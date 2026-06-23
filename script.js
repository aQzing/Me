const canvas = document.querySelector("#signal-canvas");
const ctx = canvas.getContext("2d");
const cursor = document.querySelector(".cursor-dot");
const toast = document.querySelector("#toast");

let width = 0;
let height = 0;
let points = [];
let mouse = { x: 0, y: 0 };

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.max(46, Math.floor((width * height) / 18000));
  points = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    r: index % 7 === 0 ? 2.6 : 1.4
  }));
}

function drawNetwork() {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "rgba(88,255,155,.72)";
  ctx.strokeStyle = "rgba(236,255,245,.13)";

  points.forEach((point) => {
    point.x += point.vx;
    point.y += point.vy;

    if (point.x < 0 || point.x > width) point.vx *= -1;
    if (point.y < 0 || point.y > height) point.vy *= -1;

    const dx = point.x - mouse.x;
    const dy = point.y - mouse.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 150) {
      point.x += dx * 0.002;
      point.y += dy * 0.002;
    }

    ctx.beginPath();
    ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
    ctx.fill();
  });

  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      const a = points[i];
      const b = points[j];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance < 126) {
        ctx.globalAlpha = 1 - distance / 126;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(drawNetwork);
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", (event) => {
  mouse = { x: event.clientX, y: event.clientY };
  cursor.style.transform = `translate(${event.clientX - 9}px, ${event.clientY - 9}px)`;
});

document.querySelectorAll(".magnetic").forEach((item) => {
  item.addEventListener("pointermove", (event) => {
    const rect = item.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    item.style.transform = `translate(${x * 0.12}px, ${y * 0.18}px)`;
  });
  item.addEventListener("pointerleave", () => {
    item.style.transform = "";
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("in");
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((item) => observer.observe(item));

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || entry.target.dataset.done) return;
      entry.target.dataset.done = "true";
      const target = Number(entry.target.dataset.count);
      const start = performance.now();
      const duration = 900;

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        entry.target.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3)));
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  },
  { threshold: 0.8 }
);

document.querySelectorAll("[data-count]").forEach((item) => counterObserver.observe(item));

document.querySelectorAll(".project-card").forEach((card) => {
  card.addEventListener("pointerenter", () => {
    document.querySelectorAll(".project-card").forEach((item) => item.classList.remove("active"));
    card.classList.add("active");
  });
  card.addEventListener("focus", () => {
    document.querySelectorAll(".project-card").forEach((item) => item.classList.remove("active"));
    card.classList.add("active");
  });
});

const labContent = {
  planner: {
    tag: "planner.trace",
    title: "任务规划与可控执行",
    text: "将用户意图拆成可验证步骤，约束工具调用顺序、参数来源与失败回退，让 Agent 不只是聊天，而是可靠地完成企业任务。"
  },
  tooling: {
    tag: "tool.schema",
    title: "企业工具接入",
    text: "通过 MCP、HTTP API、函数调用和权限网关，把 CRM、营销、报表、数据服务包装成模型能理解且可审计的工具能力。"
  },
  memory: {
    tag: "memory.store",
    title: "上下文与长期记忆",
    text: "区分会话上下文、业务知识、用户偏好与任务状态，结合向量检索和结构化存储，避免 Agent 记错、忘记或越界。"
  },
  guard: {
    tag: "guard.policy",
    title: "安全边界与输出约束",
    text: "用参数校验、权限裁剪、敏感动作确认、结构化响应和日志审计，为 Agent 建立企业可接受的运行边界。"
  },
  ops: {
    tag: "ops.metrics",
    title: "可观测与持续优化",
    text: "关注调用链、成本、延迟、命中率、失败原因和用户反馈，让 Agent 像生产服务一样可以监控、回放、迭代。"
  }
};

document.querySelectorAll(".node").forEach((node) => {
  node.addEventListener("click", () => {
    const content = labContent[node.dataset.node];
    document.querySelectorAll(".node").forEach((item) => item.classList.remove("active"));
    node.classList.add("active");
    document.querySelector(".output-tag").textContent = content.tag;
    document.querySelector("#lab-title").textContent = content.title;
    document.querySelector("#lab-text").textContent = content.text;
  });
});

document.querySelector("#copyPitch").addEventListener("click", async () => {
  const pitch =
    "8年经验高级 Java 工程师，专注企业级系统架构与 AI Agent 工程化，熟悉 Spring AI、LangChain4j、Google ADK、MCP 网关以及 Codex/Claude/Hermes 等 AI 研发工具。";
  try {
    await navigator.clipboard.writeText(pitch);
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = pitch;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  }
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 1700);
});

resizeCanvas();
drawNetwork();
