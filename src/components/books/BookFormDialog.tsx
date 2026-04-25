import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogActions,
  DialogContent,
  Button,
  Field,
  Input,
  Textarea,
  makeStyles,
} from '@fluentui/react-components';
import { BookAddRegular } from '@fluentui/react-icons';
import type { Book, BookFormData } from '../../types';

const bookSchema = z.object({
  title: z.string().min(1, 'El título es obligatorio').max(200),
  author: z.string().min(1, 'El autor es obligatorio').max(150),
  isbn: z.string().max(20).optional().or(z.literal('')),
  genre: z.string().max(100).optional().or(z.literal('')),
  year: z
    .number()
    .int()
    .min(1000)
    .max(new Date().getFullYear() + 1)
    .optional()
    .nullable()
    .catch(null),
  publisher: z.string().max(150).optional().or(z.literal('')),
  total_copies: z
    .number()
    .int()
    .min(1, 'Mínimo 1 ejemplar'),
  available_copies: z
    .number()
    .int()
    .min(0)
    .optional()
    .nullable()
    .catch(null),
  description: z.string().optional().or(z.literal('')),
  location: z.string().max(100).optional().or(z.literal('')),
});

type BookFormValues = z.infer<typeof bookSchema>;

const useStyles = makeStyles({
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    marginBottom: '8px',
  },
  fullWidth: {
    gridColumn: '1 / -1',
  },
  dialogContent: {
    overflowY: 'auto',
    maxHeight: '70vh',
    paddingRight: '4px',
  },
});

interface BookFormDialogProps {
  open: boolean;
  book?: Book | null;
  onClose: () => void;
  onSubmit: (data: BookFormData) => Promise<void>;
  isLoading?: boolean;
}

export function BookFormDialog({
  open,
  book,
  onClose,
  onSubmit,
  isLoading,
}: BookFormDialogProps) {
  const styles = useStyles();
  const isEdit = !!book;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookFormValues>({
    resolver: zodResolver(bookSchema),
    defaultValues: {
      title: '',
      author: '',
      isbn: '',
      genre: '',
      year: null,
      publisher: '',
      total_copies: 1,
      available_copies: null,
      description: '',
      location: '',
    },
  });

  useEffect(() => {
    if (open) {
      if (book) {
        reset({
          title: book.title,
          author: book.author,
          isbn: book.isbn ?? '',
          genre: book.genre ?? '',
          year: book.year ?? null,
          publisher: book.publisher ?? '',
          total_copies: book.total_copies,
          available_copies: book.available_copies,
          description: book.description ?? '',
          location: book.location ?? '',
        });
      } else {
        reset({
          title: '',
          author: '',
          isbn: '',
          genre: '',
          year: null,
          publisher: '',
          total_copies: 1,
          available_copies: null,
          description: '',
          location: '',
        });
      }
    }
  }, [open, book, reset]);

  const handleFormSubmit = async (values: BookFormValues) => {
    const payload: BookFormData = {
      title: values.title,
      author: values.author,
      isbn: values.isbn || undefined,
      genre: values.genre || undefined,
      year: values.year ?? undefined,
      publisher: values.publisher || undefined,
      total_copies: values.total_copies,
      available_copies: values.available_copies ?? undefined,
      description: values.description || undefined,
      location: values.location || undefined,
    };
    await onSubmit(payload);
  };

  return (
    <Dialog open={open} onOpenChange={(_, data) => { if (!data.open) onClose(); }}>
      <DialogSurface style={{ maxWidth: '680px', width: '95vw' }}>
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <DialogBody>
            <DialogTitle>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BookAddRegular />
                {isEdit ? 'Editar libro' : 'Nuevo libro'}
              </span>
            </DialogTitle>

            <DialogContent className={styles.dialogContent}>
              <div className={styles.grid}>
                {/* Título */}
                <Field
                  label="Título *"
                  validationMessage={errors.title?.message}
                  validationState={errors.title ? 'error' : 'none'}
                  className={styles.fullWidth}
                >
                  <Controller
                    name="title"
                    control={control}
                    render={({ field }) => (
                      <Input {...field} placeholder="Título del libro" />
                    )}
                  />
                </Field>

                {/* Autor */}
                <Field
                  label="Autor *"
                  validationMessage={errors.author?.message}
                  validationState={errors.author ? 'error' : 'none'}
                >
                  <Controller
                    name="author"
                    control={control}
                    render={({ field }) => (
                      <Input {...field} placeholder="Nombre del autor" />
                    )}
                  />
                </Field>

                {/* ISBN */}
                <Field
                  label="ISBN"
                  validationMessage={errors.isbn?.message}
                  validationState={errors.isbn ? 'error' : 'none'}
                >
                  <Controller
                    name="isbn"
                    control={control}
                    render={({ field }) => (
                      <Input {...field} placeholder="978-..." />
                    )}
                  />
                </Field>

                {/* Género */}
                <Field
                  label="Género"
                  validationMessage={errors.genre?.message}
                  validationState={errors.genre ? 'error' : 'none'}
                >
                  <Controller
                    name="genre"
                    control={control}
                    render={({ field }) => (
                      <Input {...field} placeholder="Novela, Historia, Ciencias..." />
                    )}
                  />
                </Field>

                {/* Editorial */}
                <Field
                  label="Editorial"
                  validationMessage={errors.publisher?.message}
                  validationState={errors.publisher ? 'error' : 'none'}
                >
                  <Controller
                    name="publisher"
                    control={control}
                    render={({ field }) => (
                      <Input {...field} placeholder="Editorial" />
                    )}
                  />
                </Field>

                {/* Año */}
                <Field
                  label="Año"
                  validationMessage={errors.year?.message}
                  validationState={errors.year ? 'error' : 'none'}
                >
                  <Controller
                    name="year"
                    control={control}
                    render={({ field }) => (
                      <Input
                        type="number"
                        placeholder="2024"
                        value={field.value?.toString() ?? ''}
                        onChange={(e) => {
                          const v = e.target.value;
                          field.onChange(v ? parseInt(v, 10) : null);
                        }}
                      />
                    )}
                  />
                </Field>

                {/* Total ejemplares */}
                <Field
                  label="Total ejemplares *"
                  validationMessage={errors.total_copies?.message}
                  validationState={errors.total_copies ? 'error' : 'none'}
                >
                  <Controller
                    name="total_copies"
                    control={control}
                    render={({ field }) => (
                      <Input
                        type="number"
                        min={1}
                        value={field.value.toString()}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value, 10) || 1)
                        }
                      />
                    )}
                  />
                </Field>

                {/* Disponibles (solo en edición) */}
                {isEdit && (
                  <Field
                    label="Ejemplares disponibles"
                    validationMessage={errors.available_copies?.message}
                    validationState={errors.available_copies ? 'error' : 'none'}
                  >
                    <Controller
                      name="available_copies"
                      control={control}
                      render={({ field }) => (
                        <Input
                          type="number"
                          min={0}
                          value={field.value?.toString() ?? '0'}
                          onChange={(e) =>
                            field.onChange(parseInt(e.target.value, 10))
                          }
                        />
                      )}
                    />
                  </Field>
                )}

                {/* Ubicación */}
                <Field
                  label="Ubicación en estante"
                  validationMessage={errors.location?.message}
                  validationState={errors.location ? 'error' : 'none'}
                >
                  <Controller
                    name="location"
                    control={control}
                    render={({ field }) => (
                      <Input {...field} placeholder="Ej: Estante A-3" />
                    )}
                  />
                </Field>

                {/* Descripción */}
                <Field
                  label="Descripción"
                  validationMessage={errors.description?.message}
                  validationState={errors.description ? 'error' : 'none'}
                  className={styles.fullWidth}
                >
                  <Controller
                    name="description"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        {...field}
                        rows={3}
                        placeholder="Sinopsis o notas sobre el libro..."
                      />
                    )}
                  />
                </Field>
              </div>
            </DialogContent>

            <DialogActions>
              <Button appearance="secondary" onClick={onClose} type="button">
                Cancelar
              </Button>
              <Button appearance="primary" type="submit" disabled={isLoading}>
                {isLoading ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear libro'}
              </Button>
            </DialogActions>
          </DialogBody>
        </form>
      </DialogSurface>
    </Dialog>
  );
}
