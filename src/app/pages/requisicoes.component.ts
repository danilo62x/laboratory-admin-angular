import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Requisicao {
  id: string;
  paciente: string;
  exame: string;
  solicitante: string;
  status: string;
  prioridade: string;
  data: string;
}

const ROWS: Requisicao[] = [
  { id: '1001', paciente: 'Marina Costa', exame: 'Hemograma completo', solicitante: 'Dr. Fábio Alves', status: 'Concluído', prioridade: 'Normal', data: '27/06/2026' },
  { id: '1002', paciente: 'Lucas Pereira', exame: 'Glicemia em jejum', solicitante: 'Dra. Ana Ribeiro', status: 'Em análise', prioridade: 'Urgente', data: '27/06/2026' },
  { id: '1003', paciente: 'Aline Souza', exame: 'TSH / T4 livre', solicitante: 'Dr. Fábio Alves', status: 'Concluído', prioridade: 'Normal', data: '26/06/2026' },
  { id: '1004', paciente: 'Rafael Lima', exame: 'Colesterol total', solicitante: 'Dra. Carla Melo', status: 'Aguardando', prioridade: 'Normal', data: '26/06/2026' },
  { id: '1005', paciente: 'Bianca Rocha', exame: 'Urina tipo I', solicitante: 'Dr. Paulo Neto', status: 'Cancelado', prioridade: 'Normal', data: '25/06/2026' },
  { id: '1006', paciente: 'Carlos Mendes', exame: 'PCR / VHS', solicitante: 'Dra. Ana Ribeiro', status: 'Em análise', prioridade: 'Urgente', data: '25/06/2026' },
  { id: '1007', paciente: 'Fernanda Dias', exame: 'Lipidograma completo', solicitante: 'Dr. Fábio Alves', status: 'Aguardando', prioridade: 'Normal', data: '24/06/2026' },
  { id: '1008', paciente: 'Gustavo Teixeira', exame: 'Vitamina D', solicitante: 'Dra. Carla Melo', status: 'Concluído', prioridade: 'Normal', data: '24/06/2026' },
  { id: '1009', paciente: 'Helena Barros', exame: 'Ferro sérico / Ferritina', solicitante: 'Dr. Paulo Neto', status: 'Concluído', prioridade: 'Normal', data: '23/06/2026' },
  { id: '1010', paciente: 'Igor Fonseca', exame: 'Coagulograma', solicitante: 'Dr. Fábio Alves', status: 'Em análise', prioridade: 'Urgente', data: '23/06/2026' },
];

@Component({
  selector: 'app-requisicoes',
  standalone: true,
  imports: [FormsModule, CardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-title-sm font-bold text-heading">Requisições</h1>
        <p class="mt-1 text-sm text-muted">Gerencie as requisições de exames laboratoriais.</p>
      </div>

      <app-card title="Lista de Requisições" subtitle="Filtre por status ou pesquise pelo paciente" icon="tables" [hasHeaderSlot]="true">
        <div card-toolbar class="flex items-center gap-2">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [(ngModel)]="search"
              placeholder="Buscar paciente..."
              class="h-9 w-48 rounded-lg border border-themed bg-gray-50 pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
          <select
            [(ngModel)]="statusFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos os status</option>
            <option value="Aguardando">Aguardando</option>
            <option value="Em análise">Em análise</option>
            <option value="Concluído">Concluído</option>
            <option value="Cancelado">Cancelado</option>
          </select>
          <button class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white hover:bg-brand-600">
            <app-icon name="plus" [size]="15" /> Nova requisição
          </button>
        </div>

        @if (selected().length > 0) {
          <div class="mb-3 flex items-center justify-between rounded-lg bg-brand-50 px-4 py-2 text-sm dark:bg-brand-500/10">
            <span class="font-medium text-brand-700 dark:text-brand-400">
              {{ selected().length }} {{ selected().length === 1 ? 'requisição selecionada' : 'requisições selecionadas' }}
            </span>
            <div class="flex gap-2">
              <button class="rounded-md border border-brand-300 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100 dark:border-brand-500/40 dark:text-brand-400 dark:hover:bg-brand-500/20">Exportar</button>
              <button class="rounded-md border border-error-300 bg-white px-2.5 py-1 text-xs font-medium text-error-700 hover:bg-error-50 dark:border-error-500/40 dark:bg-transparent dark:text-error-400 dark:hover:bg-error-500/10">Cancelar</button>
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
                <th class="py-3 pr-4 font-medium">Protocolo</th>
                <th class="py-3 pr-4 font-medium">Paciente</th>
                <th class="py-3 pr-4 font-medium">Exame</th>
                <th class="py-3 pr-4 font-medium">Médico solicitante</th>
                <th class="py-3 pr-4 font-medium">Prioridade</th>
                <th class="py-3 pr-4 font-medium">Status</th>
                <th class="py-3 pr-4 font-medium">Data</th>
                <th class="py-3 pr-4 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-themed">
              @for (row of filtered(); track row.id) {
                <tr class="text-body">
                  <td class="py-3">
                    <input type="checkbox" [checked]="selected().includes(row.id)" (change)="toggleRow(row.id)" class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800" />
                  </td>
                  <td class="py-3 pr-4 font-mono text-xs text-muted">#{{ row.id }}</td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.paciente }}</td>
                  <td class="py-3 pr-4">{{ row.exame }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.solicitante }}</td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="prioridadeClass(row.prioridade)">{{ row.prioridade }}</span>
                  </td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="statusClass(row.status)">{{ row.status }}</span>
                  </td>
                  <td class="py-3 pr-4 text-muted">{{ row.data }}</td>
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
                  <td colspan="9" class="py-8 text-center text-sm text-muted">Nenhuma requisição encontrada.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class RequisicoesPageComponent implements OnInit {
  private ui = inject(UiService);

  search = '';
  statusFilter = '';
  selected = signal<string[]>([]);

  filtered = computed(() => {
    return ROWS.filter((r) => {
      if (this.search && !r.paciente.toLowerCase().includes(this.search.toLowerCase())) return false;
      if (this.statusFilter && r.status !== this.statusFilter) return false;
      return true;
    });
  });

  allSelected = computed(() => {
    const f = this.filtered();
    return f.length > 0 && f.every((r) => this.selected().includes(r.id));
  });

  ngOnInit() {
    this.ui.setPageTitle('Requisições');
  }

  toggleAll() {
    if (this.allSelected()) this.selected.set([]);
    else this.selected.set(this.filtered().map((r) => r.id));
  }

  toggleRow(id: string) {
    this.selected.update((arr) => (arr.includes(id) ? arr.filter((s) => s !== id) : [...arr, id]));
  }

  statusClass(status: string) {
    if (status === 'Concluído') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    if (status === 'Em análise') return 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400';
    if (status === 'Aguardando') return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
  }

  prioridadeClass(prioridade: string) {
    if (prioridade === 'Urgente') return 'bg-error-50 text-error-700 dark:bg-error-500/15 dark:text-error-400';
    return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300';
  }
}
