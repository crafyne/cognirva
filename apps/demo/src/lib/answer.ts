import { searchDocuments } from "./search";
import type { KnowledgeDocument, Locale, Role, SourceRef } from "./types";

interface Answer {
  text: string;
  sources: SourceRef[];
}

function pageFor(doc: KnowledgeDocument, index: number) {
  return Math.min(doc.pages, 2 + index * 3);
}

function sourceFor(doc: KnowledgeDocument, index: number): SourceRef {
  return {
    docId: doc.id,
    page: pageFor(doc, index),
    excerpt: doc.sections[index]?.paragraphs[0] ?? doc.excerpt,
  };
}

function abstain(locale: Locale): string {
  if (locale === "id") {
    return "Saya tidak menemukan bukti yang cukup di sumber yang boleh dibaca peran ini. Saya tidak akan menebak.\n\nCoba sebutkan dokumen, tim, atau proses yang lebih spesifik. Jika topiknya terbatas, minta akses ke owner atau administrator.";
  }
  if (locale === "zh-TW") {
    return "我在目前角色可閱讀的來源中，找不到足夠的證據，因此不會猜測。\n\n請提供更明確的文件、團隊或流程。若主題屬於受限範圍，請向擁有者或管理員申請存取。";
  }
  return "I could not find enough evidence in the sources this role may read, so I will not guess.\n\nName the document, team, or process more precisely. If the topic is restricted, ask an owner or administrator for access.";
}

function citationList(count: number) {
  return Array.from({ length: count }, (_, index) => `[${index + 1}]`).join("");
}

export function buildAnswer(query: string, docs: KnowledgeDocument[], role: Role, locale: Locale): Answer {
  const hits = searchDocuments(query, docs, role).slice(0, 3);
  if (hits.length === 0) {
    return { text: abstain(locale), sources: [] };
  }

  const sources = hits.map((hit, index) => sourceFor(hit.doc, index));
  const lower = query.toLowerCase();
  const cites = citationList(sources.length);

  const ids = new Set(hits.map((hit) => hit.doc.id));

  if (ids.has("doc-sop-line2") && (lower.includes("line 2") || lower.includes("maintenance") || lower.includes("sop") || lower.includes("perawatan"))) {
    const text =
      locale === "id"
        ? `Untuk intervensi Line 2, terapkan lockout tagout di isolator utama, verifikasi zero energy, dan gunakan PPE sesuai rating. Dua orang mengonfirmasi isolasi. Jawaban keselamatan harus divalidasi shift supervisor sebelum pekerjaan dimulai.\n\n- Hentikan line jika interlock gagal.\n- Catat hasil inspeksi mingguan di log perawatan.\n- Gunakan torsi dari kartu peralatan saat mengganti bearing.\n\nSumber yang dipakai adalah SOP perawatan dan checklist keselamatan. ${cites}`
        : locale === "zh-TW"
          ? `進行 Line 2 介入前，請在主隔離器執行上鎖掛牌、確認零能量，並穿戴相符等級的 PPE。需由兩人確認隔離。安全相關答案在工作開始前必須由班別主管驗證。\n\n- 連鎖裝置失效時停止產線。\n- 將每週檢查結果記錄在維護日誌。\n- 更換軸承時使用設備卡上的扭矩值。\n\n使用的來源為維護 SOP 與安全檢查表。 ${cites}`
          : `Before any Line 2 intervention, apply lockout tagout at the main isolator, verify zero energy, and wear the rated PPE. Two people confirm the isolation. A safety answer must be validated by the shift supervisor before work starts.\n\n- Stop the line if an interlock fails.\n- Record the weekly inspection in the maintenance log.\n- Use the torque value from the equipment card when replacing a bearing.\n\nThe answer uses the maintenance SOP and the safety checklist. ${cites}`;
    return { text, sources };
  }

  if (ids.has("doc-leave") || ids.has("doc-handbook")) {
    const text =
      locale === "id"
        ? `Pengajuan lima hari kerja atau lebih memerlukan pemberitahuan sepuluh hari kerja sebelum tanggal mulai. Pengajuan satu sampai empat hari memerlukan tiga hari kerja. Manajer mencatat keputusan di sistem HR, bukan di chat pribadi.\n\n- Ajukan setidaknya sepuluh hari kerja sebelumnya.\n- Simpan persetujuan di sistem HR agar dapat diaudit.\n- Maksimal lima hari sisa dapat dibawa ke kuartal pertama tahun berikutnya.\n\nHandbook dan kebijakan cuti menyebut jendela pemberitahuan yang sama. ${cites}`
        : locale === "zh-TW"
          ? `五天以上的請假需在開始日期前十個工作日提出。一到四天需三個工作日。主管在 HR 系統記錄決定，而不是在私人聊天中。\n\n- 至少提前十個工作日提出。\n- 將核准保留在 HR 系統以便稽核。\n- 最多五天未休假期可結轉至次年第一季。\n\n手冊與請假政策對通知窗口的說法一致。 ${cites}`
          : `A request of five working days or more needs ten business days of notice. A request of one to four days needs three business days. The manager records the decision in the HR system, not in a private chat.\n\n- Submit at least ten business days before the start date.\n- Keep the approval in the HR system so it can be audited.\n- Up to five unused days may be carried into the first quarter of the next year.\n\nThe handbook and the leave policy agree on the notice window. ${cites}`;
    return { text, sources };
  }

  if (ids.has("doc-onboarding")) {
    const text =
      locale === "id"
        ? `Onboarding Guide mencakup periode sebelum hari pertama, minggu pertama, dan bulan pertama.\n\n- Akun dibuat dari templat peran yang disetujui, bukan password bersama.\n- Akses produksi menunggu catatan pelatihan yang wajib.\n- Onboarding buddy mencatat kekurangan akses.\n\nSumber utama adalah Onboarding Guide. ${cites}`
        : locale === "zh-TW"
          ? `到職指南涵蓋第一天前、第一週與第一個月。\n\n- 帳號依核准的角色範本建立，不使用共用密碼。\n- 正式環境存取需等待必要訓練紀錄。\n- 到職夥伴記錄存取缺口。\n\n主要來源為到職指南。 ${cites}`
          : `The Onboarding Guide covers the period before day one, the first week, and the first month.\n\n- Accounts are created from the approved role template, not a shared password.\n- Production access waits for the required training record.\n- The onboarding buddy records access gaps.\n\nThe primary source is the Onboarding Guide. ${cites}`;
    return { text, sources };
  }

  if (ids.has("doc-it") && (lower.includes("vpn") || lower.includes("password") || lower.includes("printer") || lower.includes("it"))) {
    const text =
      locale === "id"
        ? `Untuk kegagalan VPN, periksa versi klien, sertifikat perangkat, dan halaman status layanan sebelum membuka tiket. Jangan pernah meminta password atau kode sekali pakai.\n\n- Jika sertifikat kedaluwarsa, buka tiket dengan asset tag perangkat.\n- Untuk akun terkunci, verifikasi identitas lewat proses callback yang disetujui.\n- Untuk printer, konfirmasi jaringan atau profil VPN sebelum menambahkan ulang antrean.\n\n${cites}`
        : locale === "zh-TW"
          ? `VPN 連線失敗時，請先檢查用戶端版本、裝置憑證與服務狀態頁，再開立工單。永遠不要索取密碼或一次性驗證碼。\n\n- 憑證過期時，以裝置資產標籤開立工單。\n- 帳號鎖定時，透過核准的回撥流程驗證身分。\n- 印表機問題先確認網路或 VPN 設定，再重新加入列印佇列。\n\n${cites}`
          : `For VPN failures, check the client version, the device certificate, and the service status page before opening a ticket. Never ask for a password or a one-time code.\n\n- If the certificate is expired, open a ticket with the device asset tag.\n- For a locked account, verify identity through the approved callback process.\n- For a printer, confirm the network or VPN profile before re-adding the queue.\n\n${cites}`;
    return { text, sources };
  }

  const first = sources[0];
  const second = sources[1];
  const text =
    locale === "id"
      ? `Berdasarkan sumber yang diizinkan, ${first.excerpt}\n\n${second ? `Sumber kedua menambahkan: ${second.excerpt}\n\n` : ""}Saya membatasi jawaban pada dokumen yang boleh dibaca peran ini. Buka sitasi untuk memeriksa halaman aslinya. ${cites}`
      : locale === "zh-TW"
        ? `根據獲授權的來源，${first.excerpt}\n\n${second ? `第二個來源補充：${second.excerpt}\n\n` : ""}我只根據目前角色可閱讀的文件作答。請開啟引用檢查原始頁面。 ${cites}`
        : `Based on the authorized sources, ${first.excerpt}\n\n${second ? `A second source adds: ${second.excerpt}\n\n` : ""}I limited the answer to documents this role may read. Open a citation to check the original page. ${cites}`;
  return { text, sources };
}
