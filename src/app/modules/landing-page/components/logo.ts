import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { ThemeService } from '../../admin/settings/theme/theme.service';

@Injectable()
export class Logo {
	constructor(private themeService: ThemeService) {}

	generateTemplate(options: any): Promise<any> {
		console.log(options);
		let logoFullPath = '';
		this.themeService.themeObservable$.subscribe(theme => {
			if (theme && theme.logo) {
				console.log(theme.logo);
				logoFullPath = apiPaths.files.getFile.replace('{file_key}', theme.logo);
			}
		});
		return new Promise(resolve => {
			resolve(`
            <style>
                .logo-img {
                  max-height: 50px;
                  max-width: 200px;
                  min-width: 100px;
                 }
                </style>

                    <img src="${logoFullPath}" alt="logo" class="logo-img"/>
            `);
		});
	}
}
