import {
  Table,
  TableHeader,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
  TableCellLayout,
  Badge,
  Button,
  Text,
  Tooltip,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import {
  EditRegular,
  DeleteRegular,
  BookRegular,
  CheckmarkCircleRegular,
  DismissCircleRegular,
  EyeRegular,
} from '@fluentui/react-icons';
import type { Book } from '../../types';
import { useAuthStore } from '../../store/authStore';

const useStyles = makeStyles({
  table: {
    width: '100%',
  },
  headerCell: {
    fontWeight: '600',
    color: tokens.colorNeutralForeground2,
    fontSize: '12px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  availableBadge: {
    backgroundColor: tokens.colorStatusSuccessBackground1,
    color: tokens.colorStatusSuccessForeground1,
  },
  unavailableBadge: {
    backgroundColor: tokens.colorStatusDangerBackground1,
    color: tokens.colorStatusDangerForeground1,
  },
  actions: {
    display: 'flex',
    gap: '4px',
  },
  copiesText: {
    fontSize: '13px',
    fontVariantNumeric: 'tabular-nums',
  },
  emptyState: {
    padding: '48px',
    textAlign: 'center',
    color: tokens.colorNeutralForeground3,
  },
});

interface BookTableProps {
  books: Book[];
  onEdit: (book: Book) => void;
  onDelete: (book: Book) => void;
  onCheckAvailability: (book: Book) => void;
}

export function BookTable({
  books,
  onEdit,
  onDelete,
  onCheckAvailability,
}: BookTableProps) {
  const styles = useStyles();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  if (books.length === 0) {
    return (
      <div className={styles.emptyState}>
        <BookRegular style={{ fontSize: '48px', marginBottom: '12px', opacity: 0.4 }} />
        <Text block>No se encontraron libros</Text>
        <Text block style={{ fontSize: '13px', marginTop: '4px' }}>
          Intente con otros filtros o agregue un nuevo libro al catálogo
        </Text>
      </div>
    );
  }

  return (
    <Table className={styles.table} sortable aria-label="Catálogo de libros">
      <TableHeader>
        <TableRow>
          <TableHeaderCell className={styles.headerCell}>Título / Autor</TableHeaderCell>
          <TableHeaderCell className={styles.headerCell}>ISBN</TableHeaderCell>
          <TableHeaderCell className={styles.headerCell}>Género</TableHeaderCell>
          <TableHeaderCell className={styles.headerCell}>Año</TableHeaderCell>
          <TableHeaderCell className={styles.headerCell}>Ejemplares</TableHeaderCell>
          <TableHeaderCell className={styles.headerCell}>Disponibilidad</TableHeaderCell>
          <TableHeaderCell className={styles.headerCell}>Ubicación</TableHeaderCell>
          <TableHeaderCell className={styles.headerCell}>Acciones</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
          {books.map((book) => (
            <TableRow key={book.id}>
                <TableCell>
                  <TableCellLayout>
                    <Text weight="semibold" block truncate style={{ maxWidth: '260px' }}>
                      {book.title}
                    </Text>
                    <Text
                      size={200}
                      style={{ color: tokens.colorNeutralForeground3 }}
                    >
                      {book.author}
                    </Text>
                  </TableCellLayout>
                </TableCell>

                <TableCell>
                  <Text size={200} style={{ fontFamily: 'monospace' }}>
                    {book.isbn ?? '—'}
                  </Text>
                </TableCell>

                <TableCell>
                  <Text size={200}>{book.genre ?? '—'}</Text>
                </TableCell>

                <TableCell>
                  <Text size={200}>{book.year ?? '—'}</Text>
                </TableCell>

                <TableCell>
                  <Text className={styles.copiesText}>
                    {book.available_copies} / {book.total_copies}
                  </Text>
                </TableCell>

                <TableCell>
                  <Badge
                    appearance="tint"
                    color={book.is_available ? 'success' : 'danger'}
                    icon={
                      book.is_available ? (
                        <CheckmarkCircleRegular />
                      ) : (
                        <DismissCircleRegular />
                      )
                    }
                  >
                    {book.is_available ? 'Disponible' : 'No disponible'}
                  </Badge>
                </TableCell>

                <TableCell>
                  <Text size={200}>{book.location ?? '—'}</Text>
                </TableCell>

                <TableCell>
                  <div className={styles.actions}>
                    <Tooltip content="Consultar disponibilidad" relationship="label">
                      <Button
                        icon={<EyeRegular />}
                        appearance="subtle"
                        size="small"
                        onClick={() => onCheckAvailability(book)}
                      />
                    </Tooltip>
                    {isAdmin && (
                      <>
                        <Tooltip content="Editar" relationship="label">
                          <Button
                            icon={<EditRegular />}
                            appearance="subtle"
                            size="small"
                            onClick={() => onEdit(book)}
                          />
                        </Tooltip>
                        <Tooltip content="Eliminar" relationship="label">
                          <Button
                            icon={<DeleteRegular />}
                            appearance="subtle"
                            size="small"
                            style={{ color: tokens.colorStatusDangerForeground1 }}
                            onClick={() => onDelete(book)}
                          />
                        </Tooltip>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
          ))}
      </TableBody>
    </Table>
  );
}
