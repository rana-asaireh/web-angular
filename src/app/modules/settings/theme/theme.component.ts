import { Component, OnInit } from '@angular/core';
import { ThemeService } from './theme.service';

@Component({
    selector: 'hyr-theme',
    templateUrl: './theme.component.html',
    styleUrls: ['./theme.component.scss']
})
export class ThemeComponent implements OnInit {
    isLoading = false;
    errorMsg = '';

    constructor(private themeService: ThemeService) { }

    ngOnInit(): void {
    }

    onSubmit(themeData: any): void {
        this.isLoading = true;
        this.errorMsg = '';

        this.themeService.updateTheme(themeData).subscribe(
            () => {
                this.isLoading = false;
            },
            error => {
                this.isLoading = false;
                this.errorMsg = error?.error?.message;
            }
        );
    }
}
