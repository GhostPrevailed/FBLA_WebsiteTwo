-- Confirm email for admin user
UPDATE auth.users 
SET email_confirmed_at = now()
WHERE id = 'ffb17b91-747e-46be-a0ae-65e963b08590';

-- Grant admin role
INSERT INTO public.user_roles (user_id, role)
VALUES ('ffb17b91-747e-46be-a0ae-65e963b08590', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;