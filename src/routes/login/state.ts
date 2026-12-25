// cookie between /login and /login/callback
export const STATE_COOKIE = "login_state";

export type LoginState = { state: string; returnTo: string };
