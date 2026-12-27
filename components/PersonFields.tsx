export function PersonFields({ phoneRequired = false }: { phoneRequired?: boolean }) {
  return (
    <>
      <label className="field">
        Name
        <input name="name" autoComplete="name" required maxLength={60} pattern=".*\S.*" title="A name" />
      </label>
      <label className="field">
        {phoneRequired ? "Phone" : "Phone, if you like"}
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          required={phoneRequired}
          maxLength={24}
          pattern="[+]?([\s\(\)\/\-]*[0-9]){6,15}\s*"
          title="A phone number with at least 6 digits"
        />
      </label>
    </>
  );
}
