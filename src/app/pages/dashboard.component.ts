import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { StatsCardComponent } from '@app/components/ui/stats-card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

const EXAMES_MES = [
  { label: 'Jan', value: 62, total: '1.240' },
  { label: 'Fev', value: 74, total: '1.480' },
  { label: 'Mar', value: 55, total: '1.105' },
  { label: 'Abr', value: 88, total: '1.760' },
  { label: 'Mai', value: 95, total: '1.905' },
  { label: 'Jun', value: 78, total: '1.562' },
];

const TOP_EXAMES = [
  { label: 'Hemograma completo', qtd: '3.812', delta: '+6,2%', bg: 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400' },
  { label: 'Glicemia em jejum', qtd: '2.547', delta: '+4,1%', bg: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500' },
  { label: 'Colesterol total', qtd: '1.983', delta: '+9,3%', bg: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500' },
  { label: 'TSH / T4 livre', qtd: '1.420', delta: '-2,1%', bg: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500' },
  { label: 'Urina tipo I', qtd: '985', delta: '+1,7%', bg: 'bg-blue-light-50 text-blue-light-700 dark:bg-blue-light-500/15 dark:text-blue-light-500' },
];

const REQUISICOES_RECENTES = [
  { id: 1, paciente: 'Marina Costa', initials: 'MC', exame: 'Hemograma completo', medico: 'Dr. Fábio Alves', status: 'Concluído', data: 'Hoje, 09:42' },
  { id: 2, paciente: 'Lucas Pereira', initials: 'LP', exame: 'Glicemia em jejum', medico: 'Dra. Ana Ribeiro', status: 'Em análise', data: 'Hoje, 08:30' },
  { id: 3, paciente: 'Aline Souza', initials: 'AS', exame: 'TSH / T4 livre', medico: 'Dr. Fábio Alves', status: 'Concluído', data: 'Ontem, 16:15' },
  { id: 4, paciente: 'Rafael Lima', initials: 'RL', exame: 'Colesterol total', medico: 'Dra. Carla Melo', status: 'Aguardando', data: 'Ontem, 14:50' },
  { id: 5, paciente: 'Bianca Rocha', initials: 'BR', exame: 'Urina tipo I', medico: 'Dr. Paulo Neto', status: 'Cancelado', data: '25 jun' },
];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CardComponent, StatsCardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-title-sm font-bold text-heading">Dashboard</h1>
          <p class="mt-1 text-sm text-muted">Visão geral do laboratório — últimos 30 dias.</p>
        </div>
        <div class="flex items-center gap-2">
          <select class="surface-card h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring">
            <option>Últimos 30 dias</option>
            <option>Últimos 7 dias</option>
            <option>Este mês</option>
            <option>Este ano</option>
          </select>
          <button class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white shadow-theme-xs hover:bg-brand-600">
            <app-icon name="plus" [size]="16" /> Nova requisição
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <app-stats-card title="Requisições hoje" value="247" icon="tables" accent="brand" trend="up" trendValue="12,4%" />
        <app-stats-card title="Pacientes ativos" value="1.832" icon="users" accent="success" trend="up" trendValue="5,2%" />
        <app-stats-card title="Exames concluídos" value="4.518" icon="forms" accent="warning" trend="up" trendValue="8,7%" />
        <app-stats-card title="Pendentes" value="38" icon="bell" accent="info" trend="down" trendValue="3,1%" />
      </div>

      <div class="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <app-card title="Exames por mês" subtitle="Volume processado no semestre" icon="chart" class="xl:col-span-2 block">
          <div class="space-y-4">
            @for (row of examesMes; track row.label) {
              <div class="flex items-center gap-4">
                <span class="w-12 text-xs font-medium text-muted">{{ row.label }}</span>
                <div class="flex h-3 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div class="bg-brand-500 transition-all" [style.width.%]="row.value"></div>
                </div>
                <span class="w-20 text-right text-sm font-medium text-heading">{{ row.total }}</span>
              </div>
            }
          </div>
        </app-card>

        <app-card title="Exames mais solicitados" subtitle="Top 5 do período" icon="chart">
          <ul class="space-y-4">
            @for (src of topExames; track src.label) {
              <li class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <span class="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold" [class]="src.bg">
                    {{ src.label.charAt(0) }}
                  </span>
                  <div>
                    <p class="text-sm font-medium text-heading">{{ src.label }}</p>
                    <p class="text-xs text-muted">{{ src.qtd }} exames</p>
                  </div>
                </div>
                <span class="text-xs font-semibold" [class]="src.delta.startsWith('-') ? 'text-error-500' : 'text-success-600'">{{ src.delta }}</span>
              </li>
            }
          </ul>
        </app-card>
      </div>

      <app-card title="Requisições recentes" subtitle="Últimas requisições registradas" icon="tables">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-themed text-xs uppercase tracking-wide text-muted">
              <tr>
                <th class="py-3 pr-4 font-medium">Paciente</th>
                <th class="py-3 pr-4 font-medium">Exame</th>
                <th class="py-3 pr-4 font-medium">Médico solicitante</th>
                <th class="py-3 pr-4 font-medium">Status</th>
                <th class="py-3 pr-4 font-medium">Data</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-themed">
              @for (row of requisicoesRecentes; track row.id) {
                <tr class="text-body">
                  <td class="py-3 pr-4">
                    <div class="flex items-center gap-3">
                      <span class="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">{{ row.initials }}</span>
                      <span class="text-heading">{{ row.paciente }}</span>
                    </div>
                  </td>
                  <td class="py-3 pr-4">{{ row.exame }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.medico }}</td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="statusClass(row.status)">{{ row.status }}</span>
                  </td>
                  <td class="py-3 pr-4 text-muted">{{ row.data }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class DashboardPageComponent implements OnInit {
  private ui = inject(UiService);

  protected examesMes = EXAMES_MES;
  protected topExames = TOP_EXAMES;
  protected requisicoesRecentes = REQUISICOES_RECENTES;

  ngOnInit() {
    this.ui.setPageTitle('Dashboard');
  }

  statusClass(status: string) {
    if (status === 'Concluído') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    if (status === 'Em análise') return 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400';
    if (status === 'Aguardando') return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
  }
}
