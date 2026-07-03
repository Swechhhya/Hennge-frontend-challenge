import {
  useState,
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
} from "react";
const TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOlsiYmhyaXNpa2FzdGhhQGdtYWlsLmNvbSJdLCJpc3MiOiJoZW5uZ2UtYWRtaXNzaW9uLWNoYWxsZW5nZSIsInN1YiI6ImNoYWxsZW5nZSJ9.0coUj863aSNAsGxUSEC5mI9XMsu4p3IBtoyvEUtpfWs";
interface CreateUserFormProps {
  setUserWasCreated: Dispatch<SetStateAction<boolean>>;
}

const getPasswordErrors = (password: string): string[] => {
  const errors: string[] = [];

  if (password.length < 10) {
    errors.push("Password must be at least 10 characters long");
  }

  if (password.length > 24) {
    errors.push("Password must be at most 24 characters long");
  }

  if (password.includes(" ")) {
    errors.push("Password cannot contain spaces");
  }

  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain at least one number");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }

  return errors;
};

function CreateUserForm({ setUserWasCreated }: CreateUserFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [apiError, setApiError] = useState("");
  const passwordErrors = getPasswordErrors(password);
  const isFormValid = username.trim() !== "" && passwordErrors.length === 0;
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setApiError("");

    if (!isFormValid) {
      return;
    }
    try {
      const response = await fetch(
        "https://api.challenge.hennge.com/password-validation-challenge-api/001/challenge-signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${TOKEN}`,
          },
          body: JSON.stringify({
            username,
            password,
          }),
        },
      );
      if (response.ok) {
        setUserWasCreated(true);
        return;
      }
      if (response.status === 401 || response.status === 403) {
        setApiError("Not authenticated to access this resource.");
        return;
      }

      if (response.status === 500) {
        setApiError("Something went wrong, please try again.");
        return;
      }

      const data = await response.json();
      if (data.errors?.includes("not_allowed")) {
        setApiError(
          "Sorry, the entered password is not allowed, please try a different one.",
        );
        return;
      }
    } catch {
      setApiError("Something went wrong, please try again.");
    }
  };
  return (
    <div style={formWrapper}>
      <form style={form} onSubmit={handleSubmit}>
        {/* make sure the username and password are submitted */}
        {/* make sure the inputs have the accessible names of their labels */}
        <label htmlFor="username" style={formLabel}>
          Username
        </label>
        <input
          id="username"
          name="username"
          style={formInput}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          aria-invalid={username.trim() === ""}
        />
        <label htmlFor="password" style={formLabel}>
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          style={formInput}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={passwordErrors.length > 0}
        />
        {passwordErrors.length > 0 && (
          <ul>
            {passwordErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        )}
        {apiError && <p>{apiError}</p>}
        <button type="submit" style={formButton} disabled={!isFormValid}>
          Create User
        </button>
      </form>
    </div>
  );
}

export { CreateUserForm };

const formWrapper: CSSProperties = {
  maxWidth: "500px",
  width: "80%",
  backgroundColor: "#efeef5",
  padding: "24px",
  borderRadius: "8px",
};

const form: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
};

const formLabel: CSSProperties = {
  fontWeight: 700,
};

const formInput: CSSProperties = {
  outline: "none",
  padding: "8px 16px",
  height: "40px",
  fontSize: "14px",
  backgroundColor: "#f8f7fa",
  border: "1px solid rgba(0, 0, 0, 0.12)",
  borderRadius: "4px",
};

const formButton: CSSProperties = {
  outline: "none",
  borderRadius: "4px",
  border: "1px solid rgba(0, 0, 0, 0.12)",
  backgroundColor: "#7135d2",
  color: "white",
  fontSize: "16px",
  fontWeight: 500,
  height: "40px",
  padding: "0 8px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginTop: "8px",
  alignSelf: "flex-end",
  cursor: "pointer",
};
