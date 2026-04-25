import { makeStyles, Spinner } from '@fluentui/react-components';

const useStyles = makeStyles({
  wrapper: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '200px',
    width: '100%',
  },
});

interface LoadingSpinnerProps {
  label?: string;
}

export function LoadingSpinner({ label = 'Cargando...' }: LoadingSpinnerProps) {
  const styles = useStyles();
  return (
    <div className={styles.wrapper}>
      <Spinner size="medium" label={label} />
    </div>
  );
}
