import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  makeStyles,
  tokens,
  Text,
  Button,
} from '@fluentui/react-components';
import { BookDismissRegular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    backgroundColor: tokens.colorNeutralBackground2,
    textAlign: 'center',
    padding: '24px',
  },
});

export function NotFoundPage() {
  const styles = useStyles();
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}
      >
        <BookDismissRegular style={{ fontSize: '64px', color: tokens.colorNeutralForeground3 }} />
        <Text weight="bold" size={800} style={{ color: tokens.colorNeutralForeground3 }}>
          404
        </Text>
        <Text size={500} weight="semibold">Página no encontrada</Text>
        <Text style={{ color: tokens.colorNeutralForeground3 }}>
          La página que buscás no existe o fue movida.
        </Text>
        <Button appearance="primary" onClick={() => navigate('/catalog')}>
          Volver al catálogo
        </Button>
      </motion.div>
    </div>
  );
}
