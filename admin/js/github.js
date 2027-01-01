/**
 * لایه ارتباط با GitHub REST API v3 برای پنل مدیریت
 * پشتیبانی از تشخیص خودکار مخزن، احراز هویت با PAT،
 * تشخیص تداخل هم‌زمان (SHA Conflict) و انتشار یکپارچه (Atomic Single Commit)
 */

const API_BASE = 'https://api.github.com';
const CONTENT_PATH = 'data/content.json';

export function detectRepoFromLocation() {
  const fallback = { owner: 'cuir-gamelab', repo: 'cuir-gamelab.github.io', branch: 'main' };
  try {
    const host = window.location.hostname;
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    if (host.endsWith('.github.io')) {
      const owner = host.replace(/\.github\.io$/i, '');
      const firstPart = pathParts[0] && pathParts[0] !== 'admin' ? pathParts[0] : `${owner}.github.io`;
      return { owner, repo: firstPart, branch: 'main' };
    }
  } catch {}
  return fallback;
}

function encodeUtf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function decodeBase64ToUtf8(b64) {
  const cleaned = b64.replace(/\s+/g, '');
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8').decode(bytes);
}

export class GitHubClient {
  constructor({ owner, repo, branch = 'main', token = '' }) {
    this.owner = owner.trim();
    this.repo = repo.trim();
    this.branch = branch.trim() || 'main';
    this.token = token.trim();
  }

  get pagesUrl() {
    if (this.repo.toLowerCase() === `${this.owner.toLowerCase()}.github.io`) {
      return `https://${this.owner}.github.io/`;
    }
    return `https://${this.owner}.github.io/${this.repo}/`;
  }

  get repoUrl() {
    return `https://github.com/${this.owner}/${this.repo}`;
  }

  get collaboratorsUrl() {
    return `https://github.com/${this.owner}/${this.repo}/settings/access`;
  }

  async request(endpoint, options = {}) {
    const headers = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.headers || {}),
    };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    if (options.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
      cache: 'no-store',
    });

    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { message: text };
    }

    if (!res.ok) {
      const err = new Error(this.translateError(res.status, data?.message));
      err.status = res.status;
      err.rawMessage = data?.message || '';
      throw err;
    }
    return data;
  }

  translateError(status, message = '') {
    if (status === 401) return 'توکن گیت‌هاب نامعتبر یا منقضی شده است. لطفاً توکن صحیح وارد کنید.';
    if (status === 403) {
      return 'دسترسی نوشتن روی این مخزن وجود ندارد. مطمئن شوید توکن مجوز Contents (Read and write) روی این مخزن را دارد.';
    }
    if (status === 404) {
      return 'مخزن، شاخه یا فایل مورد نظر پیدا نشد. نام کاربری، نام مخزن و نام شاخه را بررسی کنید.';
    }
    if (status === 409 || status === 422) {
      return 'تداخل در همگام‌سازی مخزن رخ داد؛ احتمالاً تغییر جدیدی توسط مدیر دیگر ثبت شده است.';
    }
    return message ? `خطای گیت‌هاب (${status}): ${message}` : `خطای ارتباط با گیت‌هاب (کد ${status})`;
  }

  async verifyAccess() {
    const repoInfo = await this.request(`/repos/${this.owner}/${this.repo}`);
    if (repoInfo.permissions && repoInfo.permissions.push === false) {
      throw new Error('این توکن فقط دسترسی خواندن دارد و مجوز ویرایش (Write) روی مخزن را ندارد.');
    }
    return {
      defaultBranch: repoInfo.default_branch || this.branch,
      private: Boolean(repoInfo.private),
      fullName: repoInfo.full_name,
    };
  }

  async getBranchHead() {
    const ref = await this.request(`/repos/${this.owner}/${this.repo}/git/ref/heads/${encodeURIComponent(this.branch)}`);
    return ref.object.sha;
  }

  async fetchContent() {
    const [fileData, headSha] = await Promise.all([
      this.request(`/repos/${this.owner}/${this.repo}/contents/${CONTENT_PATH}?ref=${encodeURIComponent(this.branch)}`),
      this.getBranchHead(),
    ]);

    const jsonText = decodeBase64ToUtf8(fileData.content || '');
    const content = JSON.parse(jsonText);
    return {
      content,
      contentSha: fileData.sha,
      headSha,
    };
  }

  async checkRemoteState() {
    const [fileData, headSha] = await Promise.all([
      this.request(`/repos/${this.owner}/${this.repo}/contents/${CONTENT_PATH}?ref=${encodeURIComponent(this.branch)}`),
      this.getBranchHead(),
    ]);
    return {
      contentSha: fileData.sha,
      headSha,
    };
  }

  async fetchCommitHistory(perPage = 15) {
    const commits = await this.request(
      `/repos/${this.owner}/${this.repo}/commits?sha=${encodeURIComponent(this.branch)}&per_page=${perPage}`
    );
    return (commits || []).map((c) => ({
      sha: c.sha,
      shortSha: c.sha.slice(0, 7),
      message: (c.commit?.message || '').split('\n')[0],
      date: c.commit?.committer?.date || c.commit?.author?.date || '',
      url: c.html_url,
    }));
  }

  /**
   * انتشار یکپارچه (Atomic Commit) شامل data/content.json و تصاویر جدید آپلودشده
   * قبل از انتشار، SHA فایل روی گیت‌هاب را با نسخه‌ی بارگذاری‌شده مقایسه می‌کند تا تداخل هم‌زمان شناسایی شود.
   */
  async publishAtomic({
    content,
    expectedContentSha,
    pendingFiles = [],
    commitMessage = 'به‌روزرسانی محتوای سایت آزمایشگاه از پنل مدیریت',
    forceOverwrite = false,
  }) {
    const remoteState = await this.checkRemoteState();

    if (!forceOverwrite && expectedContentSha && remoteState.contentSha !== expectedContentSha) {
      const conflictErr = new Error(
        'محتوای سایت روی گیت‌هاب پس از آخرین بارگذاری شما تغییر کرده است (احتمالاً مدیر دیگری ویرایش جدید منتشر کرده است).'
      );
      conflictErr.isConflict = true;
      conflictErr.remoteState = remoteState;
      throw conflictErr;
    }

    const headCommit = await this.request(
      `/repos/${this.owner}/${this.repo}/git/commits/${remoteState.headSha}`
    );
    const baseTreeSha = headCommit.tree.sha;

    const payloadToSave = {
      ...content,
      updatedAt: new Date().toISOString(),
    };
    const jsonString = JSON.stringify(payloadToSave, null, 2) + '\n';

    // ساخت Blob برای data/content.json
    const contentBlob = await this.request(`/repos/${this.owner}/${this.repo}/git/blobs`, {
      method: 'POST',
      body: JSON.stringify({
        content: encodeUtf8ToBase64(jsonString),
        encoding: 'base64',
      }),
    });

    const treeItems = [
      {
        path: CONTENT_PATH,
        mode: '100644',
        type: 'blob',
        sha: contentBlob.sha,
      },
    ];

    // ساخت Blob برای تصاویر جدید آپلودشده
    for (const file of pendingFiles) {
      const blob = await this.request(`/repos/${this.owner}/${this.repo}/git/blobs`, {
        method: 'POST',
        body: JSON.stringify({
          content: file.base64,
          encoding: 'base64',
        }),
      });
      treeItems.push({
        path: file.path,
        mode: '100644',
        type: 'blob',
        sha: blob.sha,
      });
    }

    // ساخت درخت جدید
    const newTree = await this.request(`/repos/${this.owner}/${this.repo}/git/trees`, {
      method: 'POST',
      body: JSON.stringify({
        base_tree: baseTreeSha,
        tree: treeItems,
      }),
    });

    // ساخت کامیت واحد
    const newCommit = await this.request(`/repos/${this.owner}/${this.repo}/git/commits`, {
      method: 'POST',
      body: JSON.stringify({
        message: commitMessage.trim() || 'به‌روزرسانی محتوای سایت آزمایشگاه از پنل مدیریت',
        tree: newTree.sha,
        parents: [remoteState.headSha],
      }),
    });

    // به‌روزرسانی امن شاخه (بدون force برای جلوگیری از بازنویسی ناخواسته در لحظه انتشار)
    await this.request(`/repos/${this.owner}/${this.repo}/git/refs/heads/${encodeURIComponent(this.branch)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        sha: newCommit.sha,
        force: false,
      }),
    });

    return {
      content: payloadToSave,
      contentSha: contentBlob.sha,
      headSha: newCommit.sha,
      commitUrl: `https://github.com/${this.owner}/${this.repo}/commit/${newCommit.sha}`,
    };
  }
}
