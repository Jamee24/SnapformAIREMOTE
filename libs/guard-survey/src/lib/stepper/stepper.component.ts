/* eslint-disable @typescript-eslint/no-inferrable-types */
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-stepper',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './stepper.component.html',
    styleUrls: ['./stepper.component.scss'],
})
export class StepperComponent {
    @Input() steps: { name: string; filledCount: number; totalCount: number }[] = [];
    @Input() activeStepIndex: number = 0;
    @Output() stepSelected = new EventEmitter<number>();
    courtNameLower: string| undefined = "";
    

    constructor() { 
        this.courtNameLower = localStorage.getItem("courtName")?.trimStart().trimEnd().toLowerCase();
    }
    
    onStepClick(index: number): void {
        this.stepSelected.emit(index);
    }

    isFilled(step: { filledCount: number; totalCount: number }): boolean {
        return step.filledCount === step.totalCount;
    }
    isCaliforniaTab(tab: any): boolean {
        console.log("courtNameLower:", this.courtNameLower);
        return this.courtNameLower === "san diego county's superior court" && tab.name === "California Questions";
    }
}