import CryptoJS from 'crypto-js';

/**
 * Derives a master key from a password and salt using PBKDF2.
 */
export const deriveMasterKey = (password: string, salt: string) => {
    return CryptoJS.PBKDF2(password, salt, {
        keySize: 256 / 32,
        iterations: 100000,
    }).toString();
};

/**
 * Encrypts data using AES-GCM (simulated via CryptoJS.AES for V1, 
 * in a real app Web Crypto API is preferred for GCM).
 * We'll use AES-CBC with a random IV as a standard fallback in CryptoJS.
 */
export const encryptData = (data: string, key: string) => {
    const iv = CryptoJS.lib.WordArray.random(128 / 8);
    const encrypted = CryptoJS.AES.encrypt(data, CryptoJS.enc.Hex.parse(key), {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
    });
    return {
        cipherText: encrypted.toString(),
        iv: iv.toString(),
    };
};

/**
 * Decrypts data using AES.
 */
export const decryptData = (cipherText: string, key: string, iv: string) => {
    const decrypted = CryptoJS.AES.decrypt(cipherText, CryptoJS.enc.Hex.parse(key), {
        iv: CryptoJS.enc.Hex.parse(iv),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
    });
    return decrypted.toString(CryptoJS.enc.Utf8);
};

/**
 * Generates a random salt.
 */
export const generateSalt = () => {
    return CryptoJS.lib.WordArray.random(128 / 8).toString();
};

/**
 * Generates a high-entropy recovery key (alphanumeric for simplicity).
 */
export const generateRecoveryKey = () => {
    const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 32; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
        if ((i + 1) % 8 === 0 && i !== 31) result += '-';
    }
    return result;
};

/**
 * Generates a random password.
 */
export const generateRandomPassword = (length = 16) => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";
    let retVal = "";
    for (let i = 0, n = charset.length; i < length; ++i) {
        retVal += charset.charAt(Math.floor(Math.random() * n));
    }
    return retVal;
};
