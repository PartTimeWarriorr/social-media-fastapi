const login = async (username: string, password: string) => {
    const formData = new URLSearchParams();

    formData.append("username", username);
    formData.append("password", password);

    const response = await fetch("http://localhost:8000/user/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        credentials: "include",
        body: formData,
    });

    if (!response.ok) {
        throw new Error("Invalid username or password");
    }
};

export default login;
