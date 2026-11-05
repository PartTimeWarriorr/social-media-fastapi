interface LoginResponse {
    access_token: string;
}

const login = async (username: string, password: string): Promise<LoginResponse> => {
    const formData = new URLSearchParams();

    formData.append("username", username);
    formData.append("password", password);

    const response = await fetch("http://localhost:8000/user/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData,
    });

    if (!response.ok) {
        throw new Error("Invalid username or password");
    }

    const tokens: LoginResponse = await response.json();
    localStorage.setItem("access_token", tokens["access_token"]);
    console.log(localStorage.getItem("access_token"))

    return tokens;
};

export default login;
