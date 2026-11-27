import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Exame {
  id: string;
  codigo: string;
  nome: string;
  categoria: string;
  metodo: string;
  prazo: string;
  status: string;
}

const ROWS: Exame[] = [
  { id: '1', codigo: 'HEM-001', nome: 'Hemograma completo', categoria: 'Hematologia', metodo: 'Automação', prazo: '4h', status: 'Disponível' },
  { id: '2', codigo: 'BIO-002', nome: 'Glicemia em jejum', categoria: 'Bioquímica', metodo: 'Enzimático colorimétrico', prazo: '2h', status: 'Disponível' },
  { id: '3', codigo: 'BIO-003', nome: 'Colesterol total e frações', categoria: 'Bioquímica', metodo: 'Enzimático colorimétrico', prazo: '4h', status: 'Disponível' },
  { id: '4', codigo: 'HOR-004', nome: 'TSH / T4 livre', categoria: 'Hormônios', metodo: 'Quimioluminescência', prazo: '6h', status: 'Disponível' },
  { id: '5', codigo: 'URI-005', nome: 'Urina tipo I (EAS)', categoria: 'Urinálise', metodo: 'Microscopia', prazo: '2h', status: 'Disponível' },
  { id: '6', codigo: 'IMU-006', nome: 'PCR quantitativo', categoria: 'Imunologia', metodo: 'Nefelometria', prazo: '6h', status: 'Disponível' },
  { id: '7', codigo: 'BIO-007', nome: 'Vitamina D (25-OH)', categoria: 'Bioquímica', metodo: 'Quimioluminescência', prazo: '24h', status: 'Disponível' },
  { id: '8', codigo: 'HEM-008', nome: 'Ferro sérico / Ferritina', categoria: 'Hematologia', metodo: 'Colorimétrico', prazo: '4h', status: 'Disponível' },
  { id: '9', codigo: 'COA-009', nome: 'Coagulograma (TP/TTPA)', categoria: 'Coagulação', metodo: 'Coagulométrico', prazo: '4h', status: 'Disponível' },
  { id: '10', codigo: 'MIC-010', nome: 'Urocultura com antibiograma', categoria: 'Microbiologia', metodo: 'Cultura bacteriana', prazo: '72h', status: 'Inativo' },
];

@Component({
  selector: 'app-exames',
  standalone: true,
  imports: [FormsModule, CardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-title-sm font-bold text-heading">Exames</h1>
        <p class="mt-1 text-sm text-muted">Catálogo de exames laboratoriais disponíveis.</p>
      </div>

      <app-card title="Catálogo de Exames" subtitle="Pesquise por nome, código ou filtre por categoria" icon="forms" [hasHeaderSlot]="true">
        <div card-toolbar class="flex items-center gap-2">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [(ngModel)]="search"
              placeholder="Nome ou código..."
              class="h-9 w-48 rounded-lg border border-themed bg-gray-50 pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
          <select
            [(ngModel)]="categoriaFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todas as categorias</option>
            <option value="Hematologia">Hematologia</option>
            <option value="Bioquímica">Bioquímica</option>
            <option value="Hormônios">Hormônios</option>
            <option value="Urinálise">Urinálise</option>
            <option value="Imunologia">Imunologia</option>
            <option value="Coagulação">Coagulação</option>
            <option value="Microbiologia">Microbiologia</option>
          </select>
          <select
            [(ngModel)]="statusFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos os status</option>
            <option value="Disponível">Disponível</option>
            <option value="Inativo">Inativo</option>
          </select>
          <button class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white hover:bg-brand-600">
            <app-icon name="plus" [size]="15" /> Novo exame
          </button>
        </div>

        @if (selected().length > 0) {
          <div class="mb-3 flex items-center justify-between rounded-lg bg-brand-50 px-4 py-2 text-sm dark:bg-brand-500/10">
            <span class="font-medium text-brand-700 dark:text-brand-400">
              {{ selected().length }} {{ selected().length === 1 ? 'exame selecionado' : 'exames selecionados' }}
            </span>
            <div class="flex gap-2">
              <button class="rounded-md border border-brand-300 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100 dark:border-brand-500/40 dark:text-brand-400 dark:hover:bg-brand-500/20">Exportar</button>
              <button class="rounded-md border border-error-300 bg-white px-2.5 py-1 text-xs font-medium text-error-700 hover:bg-error-50 dark:border-error-500/40 dark:bg-transparent dark:text-error-400 dark:hover:bg-error-500/10">Inativar</button>
            </div>
          </div>
        }

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-themed text-xs uppercase tracking-wide text-muted">
              <tr>
                <th class="w-12 py-3">
                  <input type="checkbox" [checked]="allSelected()" (change)="toggleAll()" class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800" />
                </th>
                <th class="py-3 pr-4 font-medium">Código</th>
                <th class="py-3 pr-4 font-medium">Nome do exame</th>
                <th class="py-3 pr-4 font-medium">Categoria</th>
                <th class="py-3 pr-4 font-medium">Método</th>
                <th class="py-3 pr-4 font-medium">Prazo</th>
                <th class="py-3 pr-4 font-medium">Status</th>
                <th class="py-3 pr-4 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-themed">
              @for (row of filtered(); track row.id) {
                <tr class="text-body">
                  <td class="py-3">
                    <input type="checkbox" [checked]="selected().includes(row.id)" (change)="toggleRow(row.id)" class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800" />
                  </td>
                  <td class="py-3 pr-4 font-mono text-xs text-muted">{{ row.codigo }}</td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.nome }}</td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="categoriaClass(row.categoria)">{{ row.categoria }}</span>
                  </td>
                  <td class="py-3 pr-4 text-muted">{{ row.metodo }}</td>
                  <td class="py-3 pr-4">
                    <span class="font-medium text-heading">{{ row.prazo }}</span>
                  </td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="statusClass(row.status)">{{ row.status }}</span>
                  </td>
                  <td class="py-3 pr-4">
                    <div class="flex items-center justify-end gap-1">
                      <button class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-500 dark:hover:bg-gray-800"><app-icon name="eye" [size]="16" /></button>
                      <button class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-500 dark:hover:bg-gray-800"><app-icon name="edit" [size]="16" /></button>
                      <button class="rounded-md p-1.5 text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/15"><app-icon name="trash" [size]="16" /></button>
                    </div>
                  </td>
                </tr>
              }
              @if (filtered().length === 0) {
                <tr>
                  <td colspan="8" class="py-8 text-center text-sm text-muted">Nenhum exame encontrado.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class ExamesPageComponent implements OnInit {
  private ui = inject(UiService);

  search = '';
  categoriaFilter = '';
  statusFilter = '';
  selected = signal<string[]>([]);

  filtered = computed(() => {
    return ROWS.filter((r) => {
      if (this.search && !r.nome.toLowerCase().includes(this.search.toLowerCase()) && !r.codigo.toLowerCase().includes(this.search.toLowerCase())) return false;
      if (this.categoriaFilter && r.categoria !== this.categoriaFilter) return false;
      if (this.statusFilter && r.status !== this.statusFilter) return false;
      return true;
    });
  });

  allSelected = computed(() => {
    const f = this.filtered();
    return f.length > 0 && f.every((r) => this.selected().includes(r.id));
  });

  ngOnInit() {
    this.ui.setPageTitle('Exames');
  }

  toggleAll() {
    if (this.allSelected()) this.selected.set([]);
    else this.selected.set(this.filtered().map((r) => r.id));
  }

  toggleRow(id: string) {
    this.selected.update((arr) => (arr.includes(id) ? arr.filter((s) => s !== id) : [...arr, id]));
  }

  statusClass(status: string) {
    if (status === 'Disponível') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    return 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400';
  }

  categoriaClass(categoria: string): string {
    const map: Record<string, string> = {
      'Hematologia': 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400',
      'Bioquímica': 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
      'Hormônios': 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
      'Urinálise': 'bg-blue-light-50 text-blue-light-700 dark:bg-blue-light-500/15 dark:text-blue-light-500',
      'Imunologia': 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
      'Coagulação': 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
      'Microbiologia': 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400',
    };
    return map[categoria] ?? 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300';
  }
}
