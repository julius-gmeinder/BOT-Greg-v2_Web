// gregMissing: greg is not on the server, the error page shows an invite button
export type ErrorCode = "gregMissing";

// result of everything that changes something. message is shown to the user
export type ActionResult = { ok: true } | { ok: false; message: string };

// result of a changing request to the api. code is the plain text code of the api (limit, duplicate, ...)
export type ApiResult<T> = { ok: true; data: T } | { ok: false; code: string | null; message: string };

export type DiffEntry = {
    label: string;
    before: string;
    after: string;
};
