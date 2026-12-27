import Link from "next/link";
import { useState, type SubmitEvent } from "react";
import { setSignedIn } from "@/lib/store";
import { ShopFront } from "./ShopFront";

export function SignIn() {
  const [isWrong, setIsWrong] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const isRight = fields.get("user") === "admin" && fields.get("password") === "admin";
    setIsWrong(!isRight);
    if (!isRight) return;
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setIsOpening(true);
    setTimeout(() => setSignedIn(true), isCalm ? 0 : 1300);
  }

  return (
    <main className={isOpening ? "street opening" : "street"}>
      <ShopFront />
      <Link href="/" className="street-link">
        Customer page
      </Link>
      <form className="door" onSubmit={submit}>
        <div className="door-sign" aria-hidden="true">
          <div>
            <span>Closed</span>
            <span>Open</span>
          </div>
        </div>
        <h1>Sign in</h1>
        <label className="field">
          Username
          <input name="user" defaultValue="admin" autoComplete="off" autoCapitalize="none" spellCheck={false} required />
        </label>
        <label className="field">
          Password
          <input name="password" type="password" defaultValue="admin" autoComplete="off" required />
        </label>
        <button className="main-button" disabled={isOpening}>
          Open the shop
        </button>
        <p role="status">{isWrong ? "Both are admin. Please try again." : "This is a demo without registration."}</p>
      </form>
    </main>
  );
}
