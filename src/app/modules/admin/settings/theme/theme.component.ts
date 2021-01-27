import { Component, OnInit } from '@angular/core';
import { ThemeService } from './theme.service';
import { Theme } from '../../../../shared/models/theme.model';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-theme',
	templateUrl: './theme.component.html',
	styleUrls: ['./theme.component.scss'],
})
export class ThemeComponent implements OnInit {
	isLoading = false;
	successMsg = '';
	errorMsg = '';
	theme: any;
	formGroup: FormGroup = new FormGroup({});

	constructor(private themeService: ThemeService) {
		this.themeService.getTheme().subscribe(
			(data: Theme) => {
				this.theme = data;
			}
		);
	}

	ngOnInit(): void {
	}

	onSubmit(themeData: any): void {
		this.isLoading = true;
		this.successMsg = '';
		this.errorMsg = '';

		// get the default already added logo if not updated
		themeData.fileName = (themeData.logo ? themeData.logo : this.theme?.logo)

		console.log(themeData)
		this.themeService.updateTheme(themeData).subscribe(
			(data) => {
				this.isLoading = false;
				this.successMsg = 'settings.theme.theme_updated_successfully';
				this.theme = data;
			},
			() => {
				this.isLoading = false;
				this.errorMsg = 'settings.theme.error_happened';
			},
		);
	}
}
