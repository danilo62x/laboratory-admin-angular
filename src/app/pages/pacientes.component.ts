import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Paciente {
  id: string;
  nome: string;
  cpf: string;
  dataNasc: string;
  plano: string;
  telefone: string;
  ultimaVisita: string;
  status: string;
}

const ROWS: Paciente[] = [
  { id: 'P001', nome: 'Marina Costa', cpf: '321.654.987-00', dataNasc: '14/03/1985', plano: 'Unimed', telefone: '(11) 98765-4321', ultimaVisita: '27/06/2026', status: 'Ativo' },
  { id: 'P002', nome: 'Lucas Pereira', cpf: '123.456.789-01', dataNasc: '22/07/1990', plano: 'Bradesco Saúde', telefone: '(11) 97654-3210', ultimaVisita: '27/06/2026', status: 'Ativo' },
  { id: 'P003', nome: 'Aline Souza', cpf: '456.789.123-02', dataNasc: '08/11/1978', plano: 'Amil', telefone: '(21) 96543-2109', ultimaVisita: '26/06/2026', status: 'Ativo' },
  { id: 'P004', nome: 'Rafael Lima', cpf: '789.123.456-03', dataNasc: '30/05/1965', plano: 'Particular', telefone: '(31) 95432-1098', ultimaVisita: '26/06/2026', status: 'Ativo' },
  { id: 'P005', nome: 'Bianca Rocha', cpf: '654.321.098-04', dataNasc: '17/09/2000', plano: 'SulAmérica', telefone: '(41) 94321-0987', ultimaVisita: '25/06/2026', status: 'Ativo' },
  { id: 'P006', nome: 'Carlos Mendes', cpf: '987.654.321-05', dataNasc: '03/01/1958', plano: 'Unimed', telefone: '(51) 93210-9876', ultimaVisita: '25/06/2026', status: 'Ativo' },
  { id: 'P007', nome: 'Fernanda Dias', cpf: '159.753.486-06', dataNasc: '25/04/1995', plano: 'Bradesco Saúde', telefone: '(71) 92109-8765', ultimaVisita: '24/06/2026', status: 'Ativo' },
  { id: 'P008', nome: 'Gustavo Teixeira', cpf: '258.369.147-07', dataNasc: '11/12/1982', plano: 'Particular', telefone: '(85) 91098-7654', ultimaVisita: '24/06/2026', status: 'Inativo' },
  { id: 'P009', nome: 'Helena Barros', cpf: '357.951.246-08', dataNasc: '06/08/1973', plano: 'Amil', telefone: '(62) 90987-6543', ultimaVisita: '23/06/2026', status: 'Ativo' },
  { id: 'P010', nome: 'Igor Fonseca', cpf: '741.852.963-09', dataNasc: '19/02/1988', plano: 'Unimed', telefone: '(48) 99876-5432', ultimaVisita: '23/06/2026', status: 'Inativo' },
];

@Component({
  selector: 'app-pacientes',
  standalone: true,
  imports: [FormsModule, CardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-title-sm font-bold text-heading">Pacientes</h1>
        <p class="mt-1 text-sm text-muted">Cadastro e histórico de pacientes atendidos.</p>
      </div>

      <app-card title="Lista de Pacientes" subtitle="Pesquise por nome, CPF ou filtre por status" icon="users" [hasHeaderSlot]="true">
        <div card-toolbar class="flex items-center gap-2">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [(ngModel)]="search"
              placeholder="Nome ou CPF..."
              class="h-9 w-48 rounded-lg border border-themed bg-gray-50 pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
          <select
            [(ngModel)]="statusFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos</option>
            <option value="Ativo">Ativo</option>
            <option value="Inativo">Inativo</option>
          </select>
          <button class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white hover:bg-brand-600">
            <app-icon name="plus" [size]="15" /> Novo paciente
          </button>
        </div>

        @if (selected().length > 0) {
          <div class="mb-3 flex items-center justify-between rounded-lg bg-brand-50 px-4 py-2 text-sm dark:bg-brand-500/10">
            <span class="font-medium text-brand-700 dark:text-brand-400">
              {{ selected().length }} {{ selected().length === 1 ? 'paciente selecionado' : 'pacientes selecionados' }}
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
                <th class="py-3 pr-4 font-medium">Cód.</th>
                <th class="py-3 pr-4 font-medium">Nome</th>
                <th class="py-3 pr-4 font-medium">CPF</th>
                <th class="py-3 pr-4 font-medium">Nascimento</th>
                <th class="py-3 pr-4 font-medium">Plano</th>
                <th class="py-3 pr-4 font-medium">Telefone</th>
                <th class="py-3 pr-4 font-medium">Última visita</th>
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
                  <td class="py-3 pr-4 font-mono text-xs text-muted">{{ row.id }}</td>
                  <td class="py-3 pr-4">
                    <div class="flex items-center gap-2.5">
                      <span class="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                        {{ initials(row.nome) }}
                      </span>
                      <span class="font-medium text-heading">{{ row.nome }}</span>
                    </div>
                  </td>
                  <td class="py-3 pr-4 font-mono text-xs">{{ row.cpf }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.dataNasc }}</td>
                  <td class="py-3 pr-4">{{ row.plano }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.telefone }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.ultimaVisita }}</td>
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
                  <td colspan="10" class="py-8 text-center text-sm text-muted">Nenhum paciente encontrado.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class PacientesPageComponent implements OnInit {
  private ui = inject(UiService);

  initials(name: string): string {
    return (name || '').split(' ').slice(0, 2).map((w) => w[0] || '').join('');
  }

  search = '';
  statusFilter = '';
  selected = signal<string[]>([]);

  filtered = computed(() => {
    return ROWS.filter((r) => {
      if (this.search && !r.nome.toLowerCase().includes(this.search.toLowerCase()) && !r.cpf.includes(this.search)) return false;
      if (this.statusFilter && r.status !== this.statusFilter) return false;
      return true;
    });
  });

  allSelected = computed(() => {
    const f = this.filtered();
    return f.length > 0 && f.every((r) => this.selected().includes(r.id));
  });

  ngOnInit() {
    this.ui.setPageTitle('Pacientes');
  }

  toggleAll() {
    if (this.allSelected()) this.selected.set([]);
    else this.selected.set(this.filtered().map((r) => r.id));
  }

  toggleRow(id: string) {
    this.selected.update((arr) => (arr.includes(id) ? arr.filter((s) => s !== id) : [...arr, id]));
  }

  statusClass(status: string) {
    if (status === 'Ativo') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    return 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400';
  }
}
