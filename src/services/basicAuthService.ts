import { NextFunction, Request, Response } from 'express';

export const isAuthenticated = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const token = req.headers.cookie?.split('=')[1];
  if (token && token === process.env.BASIC_AUTH_TOKEN) {
    return next();
  } else {
    res.clearCookie('authToken');
  }

  // Redirect to login if the token is missing or invalid
  return res.redirect('/admin/login');
};

export const basicLogin = (req: Request, res: Response) => {
  const { username, password } = req.body;

  // Validate credentials against environment variables
  if (
    username === process.env.BASIC_AUTH_USERNAME &&
    password === process.env.BASIC_AUTH_PASSWORD
  ) {
    // Set the token as a cookie
    res.cookie('authToken', process.env.BASIC_AUTH_TOKEN, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.redirect('/admin');
  }

  // On failure, redirect back to login with an error
  return res.redirect('/admin/login?error=1');
};

export const basicLogout = (req: Request, res: Response) => {
  // Clear the authToken cookie
  res.clearCookie('authToken');

  // Redirect to the login page
  return res.redirect('/admin/login');
};
