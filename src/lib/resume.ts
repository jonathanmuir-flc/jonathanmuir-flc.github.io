/**
 * Site path of the resume PDF, or null while there is no file.
 * Resume links render only when this is set, so adding
 * public/resume.pdf is all it takes to bring them back.
 *
 * The glob is lazy: it only lists the file, nothing is imported.
 */
const found = Object.keys(import.meta.glob("/public/resume.pdf")).length > 0;

export const RESUME_PATH: string | null = found ? "/resume.pdf" : null;
