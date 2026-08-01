import jwt from "jsonwebtoken"

const isAuthenticated = async (req, res, next) => {
  try {
    const token =
      req.cookies?.token ||
      req.cookies?.cookie ||
      (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : null);

    if (!token) {
      return res.status(401).json({
        message: "User not authenticated",
        success: false,
      });
    }

    const decodedUser = jwt.verify(token, process.env.SECRET_KEY);
    if (!decodedUser) {
      return res.status(401).json({
        message: "Invalid or expired token",
        success: false,
      });
    }

    req.id = decodedUser.userId;
    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error.message);
    return res.status(401).json({
      message: "Authentication failed",
      success: false,
    });
  }
};


export default isAuthenticated;