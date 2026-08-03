import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-leave-balances',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './leave-balances.component.html'
})
export class LeaveBalancesComponent {
  @Input() soldes: any[] = [];
  @Input() currentYear!: number;
}
