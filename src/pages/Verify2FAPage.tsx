import { useEffect } from 'react';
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
import { ShieldKeyholeRegular } from '@fluentui/react-icons';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/authStore';
import axios from 'axios';

const verifySchema = z.object({
  code: z
    .string()
    .length(6, 'El código debe tener exactamente 6 dígitos')
    .regex(/^\d+$/, 'Solo números'),
});

type VerifyFormValues = z.infer<typeof verifySchema>;

const useStyles = makeStyles({
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colorNeutralBackground2,
    padding: '24px',
  },
  card: {
    width: '100%',
    maxWidth: '380px',
    padding: '40px 32px',
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '28px',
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
  codeInput: {
    fontSize: '22px',
    letterSpacing: '0.4em',
    textAlign: 'center',
    fontVariantNumeric: 'tabular-nums',
  },
  backLink: {
    textAlign: 'center',
    marginTop: '8px',
  },
});

export function Verify2FAPage() {
  const styles = useStyles();
  const navigate = useNavigate();
  const { pendingToken, setToken, token } = useAuthStore();

  useEffect(() => {
    if (token) { navigate('/catalog', { replace: true }); return; }
    if (!pendingToken) navigate('/login', { replace: true });
  }, [pendingToken, token, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setFocus,
  } = useForm<VerifyFormValues>({ resolver: zodResolver(verifySchema) });

  useEffect(() => { setFocus('code'); }, [setFocus]);

  const mutation = useMutation({
    mutationFn: ({ code }: VerifyFormValues) =>
      authApi.verify2FA(code, pendingToken!),
    onSuccess: (res) => {
      setToken(res.access_token, res.user);
      navigate('/catalog', { replace: true });
    },
  });

  const errorMsg = mutation.error
    ? axios.isAxiosError(mutation.error)
      ? mutation.error.response?.data?.error ?? 'Código inválido'
      : 'Error inesperado'
    : null;

  return (
    <div className={styles.page}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        style={{ width: '100%', maxWidth: '380px' }}
      >
        <Card className={styles.card}>
          <div className={styles.header}>
            <div className={styles.iconWrapper}>
              <ShieldKeyholeRegular style={{ fontSize: '28px', color: 'white' }} />
            </div>
            <div>
              <Text weight="bold" size={500} block>
                Verificación 2FA
              </Text>
              <Text
                block
                style={{ color: tokens.colorNeutralForeground3, fontSize: '13px', marginTop: '4px' }}
              >
                Ingresá el código de 6 dígitos que enviamos a tu email
              </Text>
            </div>
          </div>

          {errorMsg && (
            <MessageBar intent="error" style={{ marginBottom: '16px' }}>
              <MessageBarBody>{errorMsg}</MessageBarBody>
            </MessageBar>
          )}

          <form className={styles.form} onSubmit={handleSubmit((d) => mutation.mutate(d))}>
            <Field
              label="Código de verificación"
              validationMessage={errors.code?.message}
              validationState={errors.code ? 'error' : 'none'}
            >
              <Input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                style={{ fontSize: '22px', letterSpacing: '0.4em', textAlign: 'center' }}
                {...register('code')}
              />
            </Field>

            <Button
              appearance="primary"
              type="submit"
              disabled={mutation.isPending}
              style={{ height: '38px' }}
            >
              {mutation.isPending ? 'Verificando...' : 'Verificar'}
            </Button>

            <div className={styles.backLink}>
              <Button
                appearance="transparent"
                size="small"
                onClick={() => navigate('/login')}
              >
                ← Volver al inicio de sesión
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
