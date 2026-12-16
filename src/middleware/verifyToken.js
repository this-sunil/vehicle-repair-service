import jwt from "jsonwebtoken";

const getSecret = () => {
  const secret = process.env.SECRET_TOKEN;
  if (!secret) {
    throw new Error("SECRET_TOKEN is not configured");
  }
  return secret;
};

export const generateToken = (user) => {
  const payload = {
    id: user.id ?? user.userId ?? null,
    name: user.name || "Admin",
    role: user.role,
  };

  return jwt.sign(payload, getSecret(), {
    algorithm: "HS256",
    expiresIn: "30m",
  });
};

export const verifyToken = (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        status: false,
        msg: "No token provided",
      });
    }

    const token = authorization.split(" ")[1];
    if (!token) {
      return res.status(401).json({
        status: false,
        msg: "No token provided",
      });
    }

    const decoded = jwt.verify(token, getSecret(), { algorithms: ["HS256"] });
    req.user = decoded;
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        status: false,
        msg: "Session expired. Please log in again.",
      });
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        status: false,
        msg: "Invalid token. Please log in again.",
      });
    }
    return res.status(401).json({
      status: false,
      msg: "Authentication failed. Please log in again.",
    });
  }
};
