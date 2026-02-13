import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { animate, state, style, transition, trigger } from '@angular/animations';

@Component({
  selector: 'app-expansion-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './expansion-panel.component.html',
  styleUrls: ['./expansion-panel.component.scss'],
  animations: [
    trigger('expand', [
      state('open', style({ 
        display: 'block',
        height: 'auto',
        opacity: 1, 
      })),
      state('close', style({
        display: 'none',
        height: '0px',
        opacity: 0,
      })),
      transition('open => close', animate('0.2s ease-out')),
      transition('close => open', animate('0.2s ease-in'))
    ])
  ]
})
export class ExpansionPanelComponent {
  
  @Input() expanded: 'open' | 'close' = 'close';

  setExpanded() {
    this.expanded = this.expanded === 'close' ? 'open' : 'close';
  }

}