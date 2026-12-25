import type { ErrorCode, Session, Theme } from "#lib/models/index.ts";

declare global {
    namespace App {
        interface Error {
            code?: ErrorCode;
        }
        interface Locals {
            session: Session | null;
            theme: Theme;
        }
    }
}

export {};
