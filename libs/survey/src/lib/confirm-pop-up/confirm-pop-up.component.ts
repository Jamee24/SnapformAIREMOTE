import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Inject } from '@angular/core'
@Component({
    selector: 'app-confirm-pop-up',
    standalone: true,
    imports: [CommonModule, MatDialogModule],
    templateUrl: './confirm-pop-up.component.html',
    styleUrls: ['./confirm-pop-up.component.scss'],
})
export class ConfirmPopUpComponent {
    isFromLawFirm!: boolean;

    
    constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

    ngOnInit(): void {
        // Access isFromLawFirm property from the injected data
        this.isFromLawFirm = this.data.isFromLawFirm;
       
    }

    // close() {
    //     if (window != null && window.top != null) {
    //         window.close();
    //         window.close();
    //     }
    // }

}

