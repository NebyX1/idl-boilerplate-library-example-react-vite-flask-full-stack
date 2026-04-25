import { makeStyles, tokens, Text } from '@fluentui/react-components';

const useStyles = makeStyles({
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '12px 32px',
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground1,
  },
  text: {
    fontSize: '12px',
    color: tokens.colorNeutralForeground3,
  },
});

export function Footer() {
  const styles = useStyles();
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <Text className={styles.text}>
        © {year} IDL · Intendencia Departamental de Lavalleja · CRUD de Ejemplo del Boilerplate de IDL
      </Text>
    </footer>
  );
}
