/**
 * AIOS Proje Haritası — Genesis Space seed verisi
 * Prototip ağacı + memory notları + ertelenen işler birleştirildi
 */

import { useGenesisStore, type NodeData, type NodePriority, type NodeStatus, type OrphanItem } from "@/store/genesis-store";

const NOW = Date.now();
const PLAN_ID = "aios-master";
const ROOT_ID = "aios-root";

type NodeDef = {
  id: string;
  parentId: string | null;
  title: string;
  body?: string;
  status: NodeStatus;
  priority: NodePriority;
  tags?: string[];
  children?: NodeDef[];
};

const TREE: NodeDef = {
  id: ROOT_ID,
  parentId: null,
  title: "AI-OS — Kök Ekosistem",
  body: "Sürekli öğrenen, ajanları yöneten, otonom yazılım fabrikası. Tüm modüller bu köke bağlıdır.",
  status: "expanding",
  priority: "p1",
  children: [
    {
      id: "ui",
      parentId: ROOT_ID,
      title: "1. Kullanıcı Arayüzü (UI Shell)",
      body: "Next.js 16 + React 19 + Framer Motion. Kullanıcı-sistem etkileşiminin görsel katmanı.",
      status: "expanding",
      priority: "p1",
      children: [
        {
          id: "ui-shell",
          parentId: "ui",
          title: "1.1 Next.js Shell Temel",
          body: "Tamamlandı: Dock, StatusTray, WindowManager, BootSequence, SpaceRouter. C:\\AI OS\\frontend\\",
          status: "planned",
          priority: "p1",
          children: [
            {
              id: "ui-shell-dock",
              parentId: "ui-shell",
              title: "1.1.1 Dock & StatusTray",
              body: "Sürüklenebilir StatusTray, sadece Desktop+Genesis butonları, Quick Settings revizyonu.",
              status: "expanding",
              priority: "p1",
              children: [],
            },
            {
              id: "ui-shell-wm",
              parentId: "ui-shell",
              title: "1.1.2 Window Manager",
              body: "WindowLayer, WindowFrame, drag-resize. Çalışıyor.",
              status: "planned",
              priority: "p2",
              children: [],
            },
          ],
        },
        {
          id: "ui-genesis",
          parentId: "ui",
          title: "1.2 Genesis Space — Planlama Ekranı",
          body: "Infinite canvas + fraktal ağaç. Şu an üzerinde çalışıyoruz.",
          status: "expanding",
          priority: "p1",
          children: [
            {
              id: "ui-genesis-canvas",
              parentId: "ui-genesis",
              title: "1.2.1 Infinite Canvas",
              body: "Pan/zoom, wheel event, mouse drag. Tamamlandı.",
              status: "planned",
              priority: "p1",
              children: [],
            },
            {
              id: "ui-genesis-nodes",
              parentId: "ui-genesis",
              title: "1.2.2 Node Hiyerarşisi & Boyutlandırma",
              body: "Derinlik bazlı küçülme: 420→320→245→190→155px. Glassmorphic kartlar.",
              status: "expanding",
              priority: "p1",
              children: [],
            },
            {
              id: "ui-genesis-ai",
              parentId: "ui-genesis",
              title: "1.2.3 AI Command Bar",
              body: "Alt merkez floating pill. Enter → yeni child node. Backend bağlantısı bekliyor.",
              status: "pending",
              priority: "p1",
              children: [],
            },
            {
              id: "ui-genesis-ws",
              parentId: "ui-genesis",
              title: "1.2.4 WebSocket Backend Bağlantısı",
              body: "genesis-store.ts → FastAPI backend. requestExpand ve requestCreatePlan wire edilecek.",
              status: "pending",
              priority: "p2",
              children: [],
            },
          ],
        },
        {
          id: "ui-dashboard",
          parentId: "ui",
          title: "1.3 Dashboard Space",
          body: "Tüm ekosistemin kontrol kulesi. Token metrikleri, ajan durumları, proje sağlığı.",
          status: "pending",
          priority: "p2",
          children: [
            {
              id: "ui-dash-widgets",
              parentId: "ui-dashboard",
              title: "1.3.1 Widget Sistemi",
              body: "Sürüklenebilir widget grid. Token harcama, ajan maliyet analizi.",
              status: "pending",
              priority: "p2",
              children: [
                {
                  id: "ui-dash-metrics-realtime",
                  parentId: "ui-dash-widgets",
                  title: "1.3.1.1 Gerçek Zamanlı Token Grafiği",
                  status: "pending",
                  priority: "p2",
                  children: [],
                },
                {
                  id: "ui-dash-metrics-agent",
                  parentId: "ui-dash-widgets",
                  title: "1.3.1.2 Ajan Başına Maliyet Analizi",
                  status: "pending",
                  priority: "p3",
                  children: [],
                },
              ],
            },
            {
              id: "ui-dash-health",
              parentId: "ui-dashboard",
              title: "1.3.2 Proje Sağlık Durumu",
              status: "pending",
              priority: "p2",
              children: [],
            },
          ],
        },
        {
          id: "ui-notes",
          parentId: "ui",
          title: "1.4 Neural Notes Space",
          body: "Hafıza katmanının görsel arayüzü. Wiki vault ile senkron.",
          status: "pending",
          priority: "p3",
          children: [],
        },
        {
          id: "ui-quicksettings",
          parentId: "ui",
          title: "1.5 Quick Settings Revizyonu",
          body: "Mevcut Quick Settings panel kullanışlı değil. Dock pozisyon + density + ambient ayarları yeniden düzenlenecek.",
          status: "expanding",
          priority: "p2",
          children: [],
        },
      ],
    },
    {
      id: "orchestration",
      parentId: ROOT_ID,
      title: "2. Ajan Orkestrasyonu",
      body: "Ajan hiyerarşisi ve haberleşme protokolleri. Tier 1=Opus (karar), Tier 2=Sonnet/Gemini (uygulama), Tier 3=Haiku (routing).",
      status: "expanding",
      priority: "p1",
      children: [
        {
          id: "orch-opus",
          parentId: "orchestration",
          title: "2.1 Claude (Opus/Sonnet) — Judgment Tier",
          body: "Brief yazar, peer'lere delege eder. Kendi başına her şeyi yapmamalı. Bkz: feedback_delegation_pattern.md",
          status: "expanding",
          priority: "p1",
          children: [],
        },
        {
          id: "orch-gemini",
          parentId: "orchestration",
          title: "2.2 Gemini CLI — Mechanical Work",
          body: "`gemini -p 'prompt'` ile direkt çağrılır. File-ops'ta güvenilir. skeleton → onay → görsel sırası.",
          status: "expanding",
          priority: "p1",
          children: [],
        },
        {
          id: "orch-minimax",
          parentId: "orchestration",
          title: "2.3 MiniMax — Analysis/Review",
          body: "Analiz ve review'da güçlü. Doğal parallelizer. Wide dream'lerde kullan.",
          status: "pending",
          priority: "p2",
          children: [],
        },
        {
          id: "orch-haiku",
          parentId: "orchestration",
          title: "2.4 Haiku — Routing/Triage",
          body: "Arsenal'de routing table — 112+ satır. Haiku routes, Opus judges.",
          status: "planned",
          priority: "p2",
          children: [],
        },
        {
          id: "orch-comm",
          parentId: "orchestration",
          title: "2.5 Ajan Haberleşme Katmanı",
          status: "expanding",
          priority: "p1",
          children: [
            {
              id: "orch-comm-ws",
              parentId: "orch-comm",
              title: "2.5.1 WebSocket Backend (FastAPI)",
              body: "Genesis backend. requestExpand → AI expand → yeni node event.",
              status: "pending",
              priority: "p1",
              children: [],
            },
            {
              id: "orch-comm-mcp",
              parentId: "orch-comm",
              title: "2.5.2 MCP Protocol",
              body: "Model Context Protocol — server-client handshake, JSON-RPC fallback. Faz 3.",
              status: "pending",
              priority: "p2",
              children: [
                {
                  id: "orch-comm-mcp-handshake",
                  parentId: "orch-comm-mcp",
                  title: "2.5.2.1 Server-Client Handshake",
                  status: "pending",
                  priority: "p1",
                  children: [],
                },
                {
                  id: "orch-comm-mcp-fallback",
                  parentId: "orch-comm-mcp",
                  title: "2.5.2.2 JSON-RPC Fallback",
                  status: "pending",
                  priority: "p2",
                  children: [],
                },
              ],
            },
            {
              id: "orch-comm-watchdog",
              parentId: "orch-comm",
              title: "2.5.3 Watchdog Dosya İzleyici",
              body: "Hızlı yol. Dosya tabanlı mesajlaşma, polling optimizasyonu.",
              status: "expanding",
              priority: "p2",
              children: [],
            },
          ],
        },
      ],
    },
    {
      id: "memory",
      parentId: ROOT_ID,
      title: "3. Hafıza Katmanı",
      body: "Sistemin unutmaması için. Wiki Vault + Project Memory + Vektör DB üçlüsü.",
      status: "expanding",
      priority: "p1",
      children: [
        {
          id: "memory-wiki",
          parentId: "memory",
          title: "3.1 Wiki Vault (C:\\Users\\erent\\wiki\\)",
          body: "Claude + Gemini + MiniMax arasında paylaşılan ortak zemin. schema.md operasyon kılavuzu.",
          status: "expanding",
          priority: "p1",
          children: [
            {
              id: "memory-wiki-schema",
              parentId: "memory-wiki",
              title: "3.1.1 Schema.md — Operasyon Kılavuzu",
              body: "Tier 2 dökümanı. Claude ownershipi.",
              status: "expanding",
              priority: "p1",
              children: [],
            },
            {
              id: "memory-wiki-arsenal",
              parentId: "memory-wiki",
              title: "3.1.2 Arsenal — 124 Sayfa (Tamamlandı)",
              body: "Skill orchestrator ground truth. intake: cc-ecosystem/queue.md. 2026-05-15.",
              status: "planned",
              priority: "p1",
              children: [],
            },
            {
              id: "memory-wiki-dream-output",
              parentId: "memory-wiki",
              title: "3.1.3 Session Dream Output Yazımı",
              body: "wiki/.inbox/claude/ formatında. Error table + ajan performans gözlemleri. Ertelendi.",
              status: "pending",
              priority: "p1",
              children: [],
            },
          ],
        },
        {
          id: "memory-project",
          parentId: "memory",
          title: "3.2 Project Memory (.claude/projects/)",
          body: "Sohbet arası bağlam. user/feedback/project/reference türleri. MEMORY.md index.",
          status: "expanding",
          priority: "p1",
          children: [
            {
              id: "memory-project-stale",
              parentId: "memory-project",
              title: "3.2.1 Stale Memory Temizliği",
              body: "project_dream_cycle_state.md → status: completed güncellenmeli. P0.",
              status: "pending",
              priority: "p1",
              children: [],
            },
          ],
        },
        {
          id: "memory-chat-mode",
          parentId: "memory",
          title: "3.3 Chat Mode Kurulumu",
          body: "MiniMax desktop task. Wiki snapshot okut, hook ekle. Scope-matched kısa cevaplar, token-efficient.",
          status: "pending",
          priority: "p2",
          children: [],
        },
        {
          id: "memory-vector",
          parentId: "memory",
          title: "3.4 Vektör DB (Qdrant)",
          body: "Uzun vadeli semantic arama katmanı. Şu an wiki/dosya tabanlı gidiyor.",
          status: "pending",
          priority: "p3",
          children: [
            {
              id: "memory-vector-schema",
              parentId: "memory-vector",
              title: "3.4.1 Vektör DB Şema Tasarımı",
              status: "pending",
              priority: "p2",
              children: [],
            },
          ],
        },
      ],
    },
    {
      id: "dream",
      parentId: ROOT_ID,
      title: "4. Dream Döngüsü",
      body: "Sistemin kendi kendine öğrenme ve konsolidasyon döngüsü. Düzenli aralıklarla tetiklenir.",
      status: "expanding",
      priority: "p1",
      children: [
        {
          id: "dream-sweep",
          parentId: "dream",
          title: "4.1 Full Sweep Review",
          body: "5 yeni sayfa, 7 schema improvement, 4 HukukAI trigger-deferred. 2026-05-16.",
          status: "expanding",
          priority: "p1",
          children: [],
        },
        {
          id: "dream-orphan-validation",
          parentId: "dream",
          title: "4.2 Orphan Link Validation",
          body: "mcp-toolbox, hukukai, legal-vault, case-dreaming sayfaları var mı kontrol. P1.",
          status: "pending",
          priority: "p1",
          children: [],
        },
        {
          id: "dream-session-v1",
          parentId: "dream",
          title: "4.3 Session Dream Full v1",
          body: "User katılımı, metrikler, feedback loop, tetikleme kriterleri (heuristics). TRACK zaten var.",
          status: "pending",
          priority: "p2",
          children: [],
        },
        {
          id: "dream-cross-project",
          parentId: "dream",
          title: "4.4 Cross-project Konsolidasyon",
          body: "AIOS-PROTO ↔ HukukAI öğrenmelerini birleştir. Prototip felsefesi: her şey prototip, birleşince büyür.",
          status: "pending",
          priority: "p2",
          children: [],
        },
      ],
    },
    {
      id: "planning-engine",
      parentId: ROOT_ID,
      title: "5. Planlama Motoru — Bu Ekran",
      body: "Fraktal ağaç ile büyük resmi tamamlama. Yapbozun parçalarını birleştirme.",
      status: "expanding",
      priority: "p1",
      children: [
        {
          id: "planning-engine-tree",
          parentId: "planning-engine",
          title: "5.1 Fraktal Ağaç Motoru",
          body: "Recursive renderTree, depth-based sizing, parent→child küçülme.",
          status: "expanding",
          priority: "p1",
          children: [],
        },
        {
          id: "planning-engine-ai",
          parentId: "planning-engine",
          title: "5.2 AI Expand Flow",
          body: "Backend gerekiyor. Node seç → AI Command Bar → yeni child node. Neural pulse animasyonu.",
          status: "pending",
          priority: "p1",
          children: [
            {
              id: "planning-engine-ai-decomp",
              parentId: "planning-engine-ai",
              title: "5.2.1 Otomatik Parçalama Motoru",
              body: "AI prompt → structured JSON → newChildren[] dizisi → store.applyGenesisEvent",
              status: "pending",
              priority: "p1",
              children: [],
            },
            {
              id: "planning-engine-ai-qa",
              parentId: "planning-engine-ai",
              title: "5.2.2 QA Döngüsü — Bağlam Sabitleme",
              body: "Context Anchor. Günlük QA döngüsü ile plan tutarlılığını koru.",
              status: "pending",
              priority: "p2",
              children: [],
            },
          ],
        },
        {
          id: "planning-engine-orphan",
          parentId: "planning-engine",
          title: "5.3 Orphan Pool",
          body: "Yerleştirilemeyen fikirler. Sol alt köşe widget. Synthesize → ağaca ekle.",
          status: "expanding",
          priority: "p2",
          children: [],
        },
        {
          id: "planning-engine-export",
          parentId: "planning-engine",
          title: "5.4 Plan Export & Analiz",
          body: "Kopyala (text tree), AI Analiz (tüm plan özeti), Sıfırla.",
          status: "planned",
          priority: "p3",
          children: [],
        },
      ],
    },
    {
      id: "projects",
      parentId: ROOT_ID,
      title: "6. Projeler",
      body: "Bu ekosistemden beslenen aktif projeler.",
      status: "expanding",
      priority: "p1",
      children: [
        {
          id: "projects-hukukai",
          parentId: "projects",
          title: "6.1 HukukAI V3",
          body: "Ayrı repo. Ticari hukuk OS. Next.js frontend canlı (localhost:3000). Gemini CLI subprocess + Legal Vault.",
          status: "expanding",
          priority: "p1",
          children: [
            {
              id: "projects-hukukai-arch",
              parentId: "projects-hukukai",
              title: "6.1.1 4 Mimari Karar Bekliyor",
              body: "Legal vault yolu, case-dreaming entegrasyonu, auth sistemi, DB şeması. Ayrı sohbette ele alınacak.",
              status: "pending",
              priority: "p1",
              children: [],
            },
            {
              id: "projects-hukukai-gemini",
              parentId: "projects-hukukai",
              title: "6.1.2 Gemini CLI Subprocess",
              body: "`gemini -p` direkt çağrı. Admin creds: admin/admin. localhost:3000.",
              status: "expanding",
              priority: "p2",
              children: [],
            },
          ],
        },
        {
          id: "projects-mode",
          parentId: "projects",
          title: "6.2 Mode Diversifikasyon",
          body: "User talebi. 3-4 mode max. User tanımlı. Dream season TRACK I.",
          status: "pending",
          priority: "p2",
          children: [
            {
              id: "projects-mode-chat",
              parentId: "projects-mode",
              title: "6.2.1 Chat Mode (Optimize)",
              status: "pending",
              priority: "p2",
              children: [],
            },
            {
              id: "projects-mode-ml",
              parentId: "projects-mode",
              title: "6.2.2 ML/İnce Ayar Mode",
              status: "pending",
              priority: "p3",
              children: [],
            },
            {
              id: "projects-mode-custom",
              parentId: "projects-mode",
              title: "6.2.3 settings.json ile Custom Mode",
              status: "pending",
              priority: "p3",
              children: [],
            },
          ],
        },
        {
          id: "projects-methodology",
          parentId: "projects",
          title: "6.3 Kişisel Metodoloji Çalışması",
          body: "Başlanmış ama bitirilmemiş. Prototip aşamasında. Dream season'da 'metodolojini ver' sorusu sorulacak.",
          status: "pending",
          priority: "p2",
          children: [],
        },
      ],
    },
  ],
};

const ORPHANS: Omit<OrphanItem, "id">[] = [
  {
    text: "Forking Stratejisi: Sistemi fork ile böleceğiz — 1. Toplu planlama, 2. Fraktal planlama. Nereye yerleşeceği henüz belirsiz.",
    reason: "Mimari karar gerekiyor",
    createdAt: NOW,
  },
  {
    text: "Cypress E2E testler: Mevcut ama aktif değil. Zustand persist doğrulama, Space switch testi.",
    reason: "Step 2+ scope dışı bırakıldı",
    createdAt: NOW,
  },
  {
    text: "VoiceFAB fonksiyonu: Shell'de var ama scope dışı bırakıldı. Hangi modüle bağlanacağı belirsiz.",
    reason: "Tasarım kararı bekleniyor",
    createdAt: NOW,
  },
  {
    text: "Plan Mode Behavior Fix: ExitPlanMode sonsuz döngüsü. 'start', 'execute', 'go' gibi açık komut gerekli. P0.",
    reason: "Davranış düzeltmesi — nereye sınıflandırılacak?",
    createdAt: NOW,
  },
];

function flattenTree(
  node: NodeDef,
  planId: string,
  nodesAcc: Record<string, NodeData>,
  childrenIdxAcc: Record<string, string[]>
): void {
  nodesAcc[node.id] = {
    id: node.id,
    parentId: node.parentId,
    planId,
    title: node.title,
    body: node.body,
    status: node.status,
    priority: node.priority,
    tags: node.tags ?? [],
    createdAt: NOW,
    updatedAt: NOW,
  };

  if (node.children && node.children.length > 0) {
    childrenIdxAcc[node.id] = node.children.map((c) => c.id);
    for (const child of node.children) {
      flattenTree(child, planId, nodesAcc, childrenIdxAcc);
    }
  }
}

export function seedAIOSPlan(): void {
  const store = useGenesisStore.getState();

  // Zaten bu plan yüklüyse tekrar yükleme
  if (store.plans[PLAN_ID]) {
    store.setActivePlan(PLAN_ID);
    return;
  }

  const nodes: Record<string, NodeData> = {};
  const childrenIdx: Record<string, string[]> = {};
  flattenTree(TREE, PLAN_ID, nodes, childrenIdx);

  const plan = {
    id: PLAN_ID,
    title: "AIOS Master Plan E2E",
    rootNodeId: ROOT_ID,
    createdAt: NOW,
  };

  const orphans: OrphanItem[] = ORPHANS.map((o, i) => ({
    ...o,
    id: `orphan-seed-${i}`,
  }));

  useGenesisStore.setState((s) => ({
    plans: { ...s.plans, [PLAN_ID]: plan },
    nodes: { ...s.nodes, ...nodes },
    childrenIdx: { ...s.childrenIdx, ...childrenIdx },
    activePlanId: PLAN_ID,
    activeNodeId: ROOT_ID,
    orphans: s.orphans.length === 0 ? orphans : s.orphans,
  }));
}
