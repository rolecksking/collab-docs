/** Shared by the browser (quick checks) and the server (authoritative checks). No dependencies. */
export const MAX_UPLOAD_BYTES = 1_000_000;
export const SUPPORTED = [".txt", ".md", ".markdown", ".docx"] as const;
export const SUPPORTED_LABEL = ".txt, .md, .docx";
export const ACCEPT =
  ".txt,.md,.markdown,.docx,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
