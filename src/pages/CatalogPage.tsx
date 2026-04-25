import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  makeStyles,
  tokens,
  Card,
  Text,
  Input,
  Button,
  Select,
  Badge,
  MessageBar,
  MessageBarBody,
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogContent,
  DialogActions,
  Divider,
} from '@fluentui/react-components';
import {
  AddRegular,
  SearchRegular,
  ArrowLeftRegular,
  ArrowRightRegular,
  CheckmarkCircleRegular,
  DismissCircleRegular,
  DismissRegular,
} from '@fluentui/react-icons';
import { booksApi } from '../api/books';
import { queryClient } from '../api/queryClient';
import { useBooksStore } from '../store/booksStore';
import { useAuthStore } from '../store/authStore';
import { BookTable } from '../components/books/BookTable';
import { BookFormDialog } from '../components/books/BookFormDialog';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import type { Book, BookFormData } from '../types';
import axios from 'axios';

const useStyles = makeStyles({
  pageHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  title: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
    marginBottom: '16px',
  },
  searchInput: {
    minWidth: '280px',
  },
  tableCard: {
    padding: '0',
    overflow: 'hidden',
  },
  pagination: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    flexWrap: 'wrap',
    gap: '8px',
  },
  availabilityCard: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  availRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

const AVAILABILITY_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'available', label: 'Disponibles' },
  { value: 'unavailable', label: 'No disponibles' },
] as const;

export function CatalogPage() {
  const styles = useStyles();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  const {
    searchQuery, genreFilter, availabilityFilter, page,
    setSearchQuery, setGenreFilter, setAvailabilityFilter, setPage, resetFilters,
  } = useBooksStore();

  // Estados de diálogos
  const [formOpen, setFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [deletingBook, setDeletingBook] = useState<Book | null>(null);
  const [availabilityBook, setAvailabilityBook] = useState<Book | null>(null);

  // Query de libros
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['books', { search: searchQuery, genre: genreFilter, availability: availabilityFilter, page }],
    queryFn: () =>
      booksApi.list({
        search: searchQuery || undefined,
        genre: genreFilter || undefined,
        availability: availabilityFilter,
        page,
        per_page: 20,
      }),
  });

  // Query de géneros para el filtro
  const { data: genresData } = useQuery({
    queryKey: ['books-genres'],
    queryFn: booksApi.genres,
    staleTime: 1000 * 60 * 10,
  });

  // Mutaciones
  const createMutation = useMutation({
    mutationFn: (data: BookFormData) => booksApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['books-genres'] });
      setFormOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<BookFormData> }) =>
      booksApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      setFormOpen(false);
      setEditingBook(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => booksApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      setDeletingBook(null);
    },
  });

  const handleFormSubmit = async (formData: BookFormData) => {
    if (editingBook) {
      await updateMutation.mutateAsync({ id: editingBook.id, data: formData });
    } else {
      await createMutation.mutateAsync(formData);
    }
  };

  const handleEdit = (book: Book) => {
    setEditingBook(book);
    setFormOpen(true);
  };

  const handleNewBook = () => {
    setEditingBook(null);
    setFormOpen(true);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditingBook(null);
  };

  const mutationError =
    createMutation.error || updateMutation.error || deleteMutation.error;
  const mutationErrorMsg = mutationError
    ? axios.isAxiosError(mutationError)
      ? mutationError.response?.data?.error ?? 'Error al procesar la operación'
      : 'Error inesperado'
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Encabezado */}
      <div className={styles.pageHeader}>
        <div className={styles.title}>
          <Text weight="bold" size={600}>
            Catálogo de la Biblioteca
          </Text>
          <Text style={{ color: tokens.colorNeutralForeground3, fontSize: '13px' }}>
            {data
              ? `${data.total} libro${data.total !== 1 ? 's' : ''} registrado${data.total !== 1 ? 's' : ''}`
              : 'Cargando...'}
          </Text>
        </div>
        {isAdmin && (
          <Button
            appearance="primary"
            icon={<AddRegular />}
            onClick={handleNewBook}
          >
            Nuevo libro
          </Button>
        )}
      </div>

      {/* Mensaje de error de mutación */}
      {mutationErrorMsg && (
        <MessageBar intent="error" style={{ marginBottom: '12px' }}>
          <MessageBarBody>{mutationErrorMsg}</MessageBarBody>
        </MessageBar>
      )}

      {/* Controles de filtro */}
      <div className={styles.controls}>
        <Input
          className={styles.searchInput}
          contentBefore={<SearchRegular />}
          placeholder="Buscar por título, autor, ISBN..."
          value={searchQuery}
          onChange={(_, d) => setSearchQuery(d.value)}
        />

        <Select
          value={availabilityFilter}
          onChange={(_, d) => setAvailabilityFilter(d.value as typeof availabilityFilter)}
          style={{ minWidth: '160px' }}
        >
          {AVAILABILITY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>

        {genresData && genresData.length > 0 && (
          <Select
            value={genreFilter}
            onChange={(_, d) => setGenreFilter(d.value)}
            style={{ minWidth: '160px' }}
          >
            <option value="">Todos los géneros</option>
            {genresData.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </Select>
        )}

        {(searchQuery || genreFilter || availabilityFilter !== 'all') && (
          <Button
            appearance="subtle"
            icon={<DismissRegular />}
            onClick={resetFilters}
            size="small"
          >
            Limpiar filtros
          </Button>
        )}
      </div>

      {/* Tabla */}
      <Card className={styles.tableCard}>
        {isLoading ? (
          <LoadingSpinner label="Cargando catálogo..." />
        ) : isError ? (
          <MessageBar intent="error" style={{ margin: '16px' }}>
            <MessageBarBody>
              {axios.isAxiosError(error)
                ? error.response?.data?.error ?? 'Error al cargar los libros'
                : 'Error inesperado'}
            </MessageBarBody>
          </MessageBar>
        ) : (
          <BookTable
            books={data?.items ?? []}
            onEdit={handleEdit}
            onDelete={setDeletingBook}
            onCheckAvailability={setAvailabilityBook}
          />
        )}

        {/* Paginación */}
        {data && data.pages > 1 && (
          <div className={styles.pagination}>
            <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
              Página {data.page} de {data.pages}
            </Text>
            <div style={{ display: 'flex', gap: '4px' }}>
              <Button
                icon={<ArrowLeftRegular />}
                appearance="subtle"
                size="small"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Anterior
              </Button>
              <Button
                icon={<ArrowRightRegular />}
                iconPosition="after"
                appearance="subtle"
                size="small"
                disabled={page >= data.pages}
                onClick={() => setPage(page + 1)}
              >
                Siguiente
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Formulario crear/editar */}
      <BookFormDialog
        open={formOpen}
        book={editingBook}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />

      {/* Confirmar eliminar */}
      <ConfirmDialog
        open={!!deletingBook}
        title="Eliminar libro"
        message={`¿Estás seguro de que querés eliminar "${deletingBook?.title}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        onConfirm={() => deletingBook && deleteMutation.mutate(deletingBook.id)}
        onCancel={() => setDeletingBook(null)}
        danger
      />

      {/* Dialog disponibilidad */}
      {availabilityBook && (
        <Dialog
          open={!!availabilityBook}
          onOpenChange={(_, d) => { if (!d.open) setAvailabilityBook(null); }}
        >
          <DialogSurface style={{ maxWidth: '400px' }}>
            <DialogBody>
              <DialogTitle>Disponibilidad del libro</DialogTitle>
              <DialogContent>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div>
                    <Text weight="semibold" block>{availabilityBook.title}</Text>
                    <Text
                      block
                      style={{ color: tokens.colorNeutralForeground3, fontSize: '13px' }}
                    >
                      {availabilityBook.author}
                    </Text>
                  </div>
                  <Divider />
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text>Total de ejemplares:</Text>
                    <Text weight="semibold">{availabilityBook.total_copies}</Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text>Ejemplares disponibles:</Text>
                    <Text weight="semibold">{availabilityBook.available_copies}</Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text>Estado:</Text>
                    <Badge
                      appearance="tint"
                      color={availabilityBook.is_available ? 'success' : 'danger'}
                      icon={
                        availabilityBook.is_available ? (
                          <CheckmarkCircleRegular />
                        ) : (
                          <DismissCircleRegular />
                        )
                      }
                    >
                      {availabilityBook.is_available ? 'Disponible' : 'Sin ejemplares disponibles'}
                    </Badge>
                  </div>
                  {availabilityBook.location && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Text>Ubicación:</Text>
                      <Text weight="semibold">{availabilityBook.location}</Text>
                    </div>
                  )}
                </div>
              </DialogContent>
              <DialogActions>
                <Button appearance="primary" onClick={() => setAvailabilityBook(null)}>
                  Cerrar
                </Button>
              </DialogActions>
            </DialogBody>
          </DialogSurface>
        </Dialog>
      )}
    </motion.div>
  );
}
