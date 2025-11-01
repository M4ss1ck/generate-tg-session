class TelegramSessionGenerator {
  constructor() {
    this.client = null;
    this.checkDependencies();
    this.initializeElements();
    this.bindEvents();
    this.validateConfiguration();
  }

  checkDependencies() {
    if (typeof telegram === "undefined") {
      console.error("GramJS (telegram) library not loaded!");
      alert("Error: GramJS library not loaded. Please refresh the page.");
      return false;
    }

    console.log("GramJS loaded successfully");
    console.log("Available telegram object:", Object.keys(telegram));
    return true;
  }

  initializeElements() {
    // API Configuration
    this.apiIdInput = document.getElementById("apiId");
    this.apiHashInput = document.getElementById("apiHash");
    this.configWarning = document.getElementById("configWarning");

    // Form elements
    this.phoneInput = document.getElementById("phone");
    this.phoneSend = document.getElementById("phoneSend");
    this.codeInput = document.getElementById("code");
    this.codeSend = document.getElementById("codeSend");
    this.passwordInput = document.getElementById("password");
    this.passwordSend = document.getElementById("passwordSend");

    // UI elements
    this.phoneGroup = document.getElementById("phoneGroup");
    this.codeGroup = document.getElementById("codeGroup");
    this.passwordGroup = document.getElementById("passwordGroup");
    this.loading = document.getElementById("loading");
    this.result = document.getElementById("result");
    this.sessionString = document.getElementById("sessionString");
    this.copyBtn = document.getElementById("copyBtn");
    this.errorAlert = document.getElementById("errorAlert");

    // Load saved API credentials
    this.loadSavedCredentials();
  }

  bindEvents() {
    // API configuration change
    this.apiIdInput.addEventListener("input", () =>
      this.validateConfiguration()
    );
    this.apiHashInput.addEventListener("input", () =>
      this.validateConfiguration()
    );

    // Phone submission
    this.phoneSend.addEventListener("click", () => this.handlePhoneSubmit());
    this.phoneInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter" && !this.phoneSend.disabled) {
        this.handlePhoneSubmit();
      }
    });

    // Code submission
    this.codeSend.addEventListener("click", () => this.handleCodeSubmit());
    this.codeInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        this.handleCodeSubmit();
      }
    });

    // Password submission
    this.passwordSend.addEventListener("click", () =>
      this.handlePasswordSubmit()
    );
    this.passwordInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        this.handlePasswordSubmit();
      }
    });

    // Copy button
    this.copyBtn.addEventListener("click", () => this.copySessionString());
  }

  loadSavedCredentials() {
    const savedApiId = localStorage.getItem("telegram_api_id");
    const savedApiHash = localStorage.getItem("telegram_api_hash");

    if (savedApiId) this.apiIdInput.value = savedApiId;
    if (savedApiHash) this.apiHashInput.value = savedApiHash;
  }

  saveCredentials() {
    localStorage.setItem("telegram_api_id", this.apiIdInput.value);
    localStorage.setItem("telegram_api_hash", this.apiHashInput.value);
  }

  validateConfiguration() {
    const apiId = this.apiIdInput.value.trim();
    const apiHash = this.apiHashInput.value.trim();

    const isValid = apiId && apiHash && !isNaN(apiId) && apiId > 0;

    this.phoneInput.disabled = !isValid;
    this.phoneSend.disabled = !isValid;

    if (isValid) {
      this.configWarning.style.display = "none";
      this.saveCredentials();
    } else {
      this.configWarning.style.display = "block";
    }

    return isValid;
  }

  showError(message) {
    this.errorAlert.textContent = message;
    this.errorAlert.style.display = "block";
    setTimeout(() => {
      this.errorAlert.style.display = "none";
    }, 5000);
  }

  hideError() {
    this.errorAlert.style.display = "none";
  }

  showLoading(message = "Processing...") {
    this.loading.querySelector("p").textContent = message;
    this.loading.style.display = "block";
  }

  hideLoading() {
    this.loading.style.display = "none";
  }

  showGroup(group) {
    // Hide all groups first
    [this.phoneGroup, this.codeGroup, this.passwordGroup].forEach((g) => {
      g.classList.remove("active");
    });

    // Show the specified group with animation
    setTimeout(() => {
      group.classList.add("active");
    }, 150);
  }

  async initializeClient() {
    if (!this.validateConfiguration()) {
      throw new Error("Please provide valid API ID and API Hash");
    }

    const apiId = parseInt(this.apiIdInput.value.trim());
    const apiHash = this.apiHashInput.value.trim();

    console.log("Initializing Telegram client with API ID:", apiId);

    try {
      const { TelegramClient } = telegram;
      const { StringSession } = telegram.sessions;

      console.log("Creating TelegramClient instance...");

      this.client = new TelegramClient(new StringSession(""), apiId, apiHash, {
        connectionRetries: 5,
        useWSS: false,
        timeout: 10000,
      });

      console.log("TelegramClient created successfully");
      return this.client;
    } catch (error) {
      console.error("Failed to create TelegramClient:", error);
      throw new Error("Failed to initialize Telegram client: " + error.message);
    }
  }

  async handlePhoneSubmit() {
    try {
      this.hideError();

      const phone = this.phoneInput.value.trim();
      if (!phone) {
        throw new Error("Please enter your phone number");
      }

      // Validate phone number format
      if (!/^\+?[1-9]\d{1,14}$/.test(phone.replace(/\s/g, ""))) {
        throw new Error(
          "Please enter a valid phone number with country code (e.g., +1234567890)"
        );
      }

      this.phoneInput.disabled = true;
      this.phoneSend.disabled = true;
      this.showLoading("Initializing Telegram client...");

      // Initialize client if not already done
      if (!this.client) {
        await this.initializeClient();
      }

      this.showLoading("Sending verification code...");

      // Store phone for later use
      this.phoneNumber = phone;

      // Start the authentication process using the phoneCallback pattern
      await this.client.start({
        phoneNumber: this.phoneCallback.bind(this),
        phoneCode: this.codeCallback.bind(this),
        password: this.passwordCallback.bind(this),
        onError: (err) => {
          console.error("Authentication error:", err);
          throw err;
        },
      });

      // If we reach here, authentication was successful
      this.showSuccess();
    } catch (error) {
      console.error("Phone submission error:", error);
      this.handleAuthError(error);
    }
  }

  phoneCallback() {
    // Return the stored phone number
    return Promise.resolve(this.phoneNumber);
  }

  codeCallback() {
    this.hideLoading();
    this.showGroup(this.codeGroup);
    this.codeInput.focus();

    return new Promise((resolve, reject) => {
      this.codeResolve = resolve;
      this.codeReject = reject;
    });
  }

  passwordCallback() {
    this.hideLoading();
    this.showGroup(this.passwordGroup);
    this.passwordInput.focus();

    return new Promise((resolve, reject) => {
      this.passwordResolve = resolve;
      this.passwordReject = reject;
    });
  }

  handleCodeSubmit() {
    const code = this.codeInput.value.trim();

    if (!code) {
      this.showError("Please enter the verification code");
      return;
    }

    if (!/^\d{5}$/.test(code)) {
      this.showError("Verification code should be 5 digits");
      return;
    }

    this.codeInput.disabled = true;
    this.codeSend.disabled = true;
    this.showLoading("Verifying code...");

    if (this.codeResolve) {
      this.codeResolve(code);
    }
  }

  handlePasswordSubmit() {
    const password = this.passwordInput.value;

    if (!password) {
      this.showError("Please enter your two-factor authentication password");
      return;
    }

    this.passwordInput.disabled = true;
    this.passwordSend.disabled = true;
    this.showLoading("Verifying password...");

    if (this.passwordResolve) {
      this.passwordResolve(password);
    }
  }

  showSuccess() {
    this.hideLoading();

    // Hide all form groups
    [this.phoneGroup, this.codeGroup, this.passwordGroup].forEach((group) => {
      group.classList.remove("active");
    });

    // Get the session string
    const sessionStr = this.client.session.save();
    this.sessionString.textContent = sessionStr;

    // Show result with animation
    this.result.classList.add("success");
    this.result.style.display = "block";

    console.log(
      "%c Session created successfully!",
      "color: #28a745; font-weight: bold;"
    );
    console.log("%c Session string: " + sessionStr, "color: #28a745;");
  }

  handleAuthError(error) {
    this.hideLoading();

    // Reset form state
    this.phoneInput.disabled = false;
    this.phoneSend.disabled = false;
    this.codeInput.disabled = false;
    this.codeSend.disabled = false;
    this.passwordInput.disabled = false;
    this.passwordSend.disabled = false;

    let errorMessage = "An error occurred during authentication.";

    if (error.message.includes("PHONE_CODE_INVALID")) {
      errorMessage = "Invalid verification code. Please try again.";
      this.codeInput.value = "";
      this.codeInput.focus();
    } else if (error.message.includes("PASSWORD_HASH_INVALID")) {
      errorMessage = "Invalid password. Please try again.";
      this.passwordInput.value = "";
      this.passwordInput.focus();
    } else if (error.message.includes("PHONE_NUMBER_INVALID")) {
      errorMessage =
        "Invalid phone number. Please check the format and try again.";
      this.showGroup(this.phoneGroup);
    } else if (error.message.includes("API_ID_INVALID")) {
      errorMessage = "Invalid API ID. Please check your credentials.";
    } else if (error.message.includes("API_HASH_INVALID")) {
      errorMessage = "Invalid API Hash. Please check your credentials.";
    } else if (error.message.includes("FLOOD_WAIT")) {
      const waitTime = error.message.match(/\d+/);
      errorMessage = `Too many attempts. Please wait ${
        waitTime ? waitTime[0] : "60"
      } seconds and try again.`;
    } else if (error.message) {
      errorMessage = error.message;
    }

    this.showError(errorMessage);

    // Reject pending promises
    if (this.codeReject) {
      this.codeReject(error);
      this.codeReject = null;
    }
    if (this.passwordReject) {
      this.passwordReject(error);
      this.passwordReject = null;
    }
  }

  async copySessionString() {
    try {
      const sessionText = this.sessionString.textContent;
      await navigator.clipboard.writeText(sessionText);

      // Update button text temporarily
      const originalText = this.copyBtn.textContent;
      this.copyBtn.textContent = "✅ Copied!";
      this.copyBtn.style.background = "#28a745";

      setTimeout(() => {
        this.copyBtn.textContent = originalText;
        this.copyBtn.style.background = "";
      }, 2000);
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = this.sessionString.textContent;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);

      this.copyBtn.textContent = "✅ Copied!";
      setTimeout(() => {
        this.copyBtn.textContent = "📋 Copy Session String";
      }, 2000);
    }
  }
}

// Initialize the application when the page loads
document.addEventListener("DOMContentLoaded", () => {
  new TelegramSessionGenerator();
});

// Handle page visibility changes to prevent connection issues
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    console.log("Page hidden - connection may be affected");
  }
});

// Add some utility functions for better UX
window.addEventListener("beforeunload", (e) => {
  // Warn user if they're in the middle of authentication
  const hasActiveSession = document.querySelector(
    ".form-group.active:not(#phoneGroup)"
  );
  if (hasActiveSession) {
    e.preventDefault();
    e.returnValue =
      "Are you sure you want to leave? Your authentication process will be interrupted.";
  }
});
