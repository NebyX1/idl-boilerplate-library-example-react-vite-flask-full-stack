import { useState, useCallback } from 'react';
import { makeStyles, Field, Input, Button } from '@fluentui/react-components';
import { ArrowCounterclockwiseRegular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  row: {
    display: 'flex',
    gap: '8px',
    alignItems: 'flex-start',
  },
  input: {
    flex: 1,
  },
});

function generateNumbers() {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  return { a, b };
}

interface MathCaptchaProps {
  onValidChange: (valid: boolean) => void;
  showError?: boolean;
}

export function MathCaptcha({ onValidChange, showError }: MathCaptchaProps) {
  const styles = useStyles();
  const [nums, setNums] = useState(generateNumbers);
  const [value, setValue] = useState('');
  const [touched, setTouched] = useState(false);

  const isValid = value !== '' && parseInt(value, 10) === nums.a + nums.b;
  const showValidationError = (touched || showError) && !isValid;
  const errorMessage = value === '' ? 'Este campo es requerido' : 'Respuesta incorrecta';

  const refresh = useCallback(() => {
    setNums(generateNumbers());
    setValue('');
    setTouched(false);
    onValidChange(false);
  }, [onValidChange]);

  const handleChange = (val: string) => {
    setValue(val);
    setTouched(true);
    const num = parseInt(val, 10);
    onValidChange(val !== '' && !isNaN(num) && num === nums.a + nums.b);
  };

  return (
    <Field
      label={`Verificación: ¿Cuánto es ${nums.a} + ${nums.b}?`}
      validationMessage={showValidationError ? errorMessage : undefined}
      validationState={showValidationError ? 'error' : 'none'}
    >
      <div className={styles.row}>
        <Input
          className={styles.input}
          type="number"
          value={value}
          onChange={(_, data) => handleChange(data.value)}
          placeholder="Escribe el resultado"
        />
        <Button
          appearance="subtle"
          icon={<ArrowCounterclockwiseRegular />}
          onClick={refresh}
          title="Nueva pregunta"
          type="button"
        />
      </div>
    </Field>
  );
}
