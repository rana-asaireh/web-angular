import { Component, OnInit } from '@angular/core';
import { ThemeService } from './theme.service';
import { Theme } from '@shared/models/theme.model';
import { FormGroup } from '@angular/forms';
import { ADMIN_ROLES } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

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
	canUpdate = false;

	constructor(private themeService: ThemeService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.themeService.getTheme().subscribe((data: Theme) => {
			this.theme = data;
		});

		this.initRoles();
	}

	initRoles(): void {
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.THEME_SETTINGS_UPDATE);
	}

	onSubmit(themeData: any): void {
		this.isLoading = true;
		this.successMsg = '';
		this.errorMsg = '';

		this.themeService.updateTheme(themeData).subscribe(
			data => {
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
