import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  makeStyles,
  tokens,
  Card,
  Field,
  Input,
  Button,
  Text,
  MessageBar,
  MessageBarBody,
} from '@fluentui/react-components';
import { BookRegular, MailRegular, LockClosedRegular } from '@fluentui/react-icons';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/authStore';
import type { LoginRequest } from '../types';
import { MathCaptcha } from '../components/ui/MathCaptcha';
import axios from 'axios';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'La contraseña es requerida'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const useStyles = makeStyles({
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colorNeutralBackground2,
    padding: '24px',
  },
  card: {
    width: '100%',
    maxWidth: '400px',
    padding: '40px 32px',
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '32px',
    gap: '12px',
    textAlign: 'center',
  },
  iconWrapper: {
    width: '56px',
    height: '56px',
    borderRadius: '14px',
    backgroundColor: tokens.colorBrandBackground,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  subtitle: {
    color: tokens.colorNeutralForeground3,
    fontSize: '13px',
  },
});

export function LoginPage() {
  const styles = useStyles();
  const navigate = useNavigate();
  const { setPendingToken, token } = useAuthStore();
  const [captchaValid, setCaptchaValid] = useState(false);
  const [captchaSubmitted, setCaptchaSubmitted] = useState(false);

  // Si ya está autenticado, redirigir al catálogo
  useEffect(() => {
    if (token) navigate('/catalog', { replace: true });
  }, [token, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const mutation = useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: (res) => {
      setPendingToken(res.pending_token);
      navigate('/verify-2fa');
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    setCaptchaSubmitted(true);
    if (!captchaValid) return;
    mutation.mutate(data);
  };

  const errorMsg = mutation.error
    ? axios.isAxiosError(mutation.error)
      ? mutation.error.response?.data?.error ?? 'Error de conexión'
      : 'Error inesperado'
    : null;

  return (
    <div className={styles.page}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        style={{ width: '100%', maxWidth: '400px' }}
      >
        <Card className={styles.card}>
          <div className={styles.header}>
            <div className={styles.iconWrapper}>
              <BookRegular style={{ fontSize: '28px', color: 'white' }} />
            </div>
            <div>
              <Text weight="bold" size={500} block>
                Biblioteca Municipal
              </Text>
              <Text className={styles.subtitle} block>
                Casa de la Cultura de Lavalleja
              </Text>
              <Text className={styles.subtitle} block style={{ marginTop: '4px' }}>
                CRUD de Ejemplo del Boilerplate de IDL
              </Text>
            </div>
          </div>

          {errorMsg && (
            <MessageBar intent="error" style={{ marginBottom: '16px' }}>
              <MessageBarBody>{errorMsg}</MessageBarBody>
            </MessageBar>
          )}

          <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
            <Field
              label="Email"
              validationMessage={errors.email?.message}
              validationState={errors.email ? 'error' : 'none'}
            >
              <Input
                type="email"
                contentBefore={<MailRegular />}
                placeholder="usuario@ejemplo.com"
                {...register('email')}
              />
            </Field>

            <Field
              label="Contraseña"
              validationMessage={errors.password?.message}
              validationState={errors.password ? 'error' : 'none'}
            >
              <Input
                type="password"
                contentBefore={<LockClosedRegular />}
                placeholder="••••••••"
                {...register('password')}
              />
            </Field>

            <MathCaptcha
              onValidChange={setCaptchaValid}
              showError={captchaSubmitted}
            />

            <Button
              appearance="primary"
              type="submit"
              disabled={mutation.isPending}
              style={{ marginTop: '8px', height: '38px' }}
            >
              {mutation.isPending ? 'Verificando...' : 'Iniciar sesión'}
            </Button>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
