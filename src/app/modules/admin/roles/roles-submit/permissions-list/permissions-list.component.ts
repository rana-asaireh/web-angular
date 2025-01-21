import { InputBase } from '@shared/components/form-inputs/input-base';
import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { RolesService } from '../../services/roles.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TRANSLATION_VERSION_V1 } from '@shared/constants/general';

@Component({
	selector: 'hyr-permissions-list',
	templateUrl: './permissions-list.component.html',
	styleUrls: ['./permissions-list.component.scss'],
})
export class PermissionsListComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() categoriesList: any[] = [];
	@Input() permissionsList: string[] = [];
	@Input() isViewMode = false;
	checkBox = new Checkbox({
		key: 'perm._id',
		label: `settings.roles.${'perm.name'}`,
		value: false,
		config: {
			hideTopLabel: true,
			isCard: true,
		},
	});
	active = 0;
	forms: any = {};
	permissionsControls: any[] = [];
	categoriesListIcons: string[] = [];
	rolesTranslationVersion = {
		[ADMIN_ROLES.JOB_OFFER_EXPORT_TO_EXCEL]: TRANSLATION_VERSION_V1,
		[ADMIN_ROLES.CANDIDATE_SEARCH_EXPORT_TO_EXCEL]: TRANSLATION_VERSION_V1,
		[ADMIN_ROLES.DASHBOARD_VIEW_EXPORT_TO_EXCEL]: TRANSLATION_VERSION_V1,
	};

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private rolesService: RolesService,
	) {}

	ngOnInit(): void {
		this.rolesService.getPermissions().subscribe((result: any) => {
			result.map((category: any, catIndex: number) => {
				this.addCategory(this.newCategory(category.key));
				this.setupGroups(category, catIndex);
			});
			this.setupPermissionsInputs(result);
			this.setupCategoriesInputs(result);
			this.patchPreSelectedPermissions();
			if (this.isViewMode) {
				this.formGroup.disable();
			}
		});
	}

	// setup permission groups and permissions form controls
	setupGroups(category: any, catIndex: number): void {
		category?.permissions.map((permission: any) => {
			const groupName =
				(permission.name as string).substring(0, (permission.name as string).indexOf('_')) || permission.name;
			if (
				!this.permissionGroups(catIndex).controls.find((group: any) => {
					return group?.controls?.key?.value === groupName;
				})
			) {
				this.addGroup(catIndex, this.newGroup(groupName));
			}
			this.addPermissionInGroup(
				catIndex,
				groupName,
				this.newPermission(
					permission._id,
					this.inputsGenerator.generateFormControl(
						new Checkbox({
							key: permission._id,
							label: `settings.roles.${permission.name}`,
							value: false,
							config: {
								hideTopLabel: true,
								isCard: true,
							},
						}),
					),
				),
			);
		});
	}

	// setup permissions inputs
	setupPermissionsInputs(result: any): void {
		result.forEach((item: any) => {
			item?.permissions?.forEach((perm: any) => {
				const permissionId = perm._id;
				const permissionName = perm.name;
				this.permissionsControls[permissionId] = new Checkbox({
					key: permissionId,
					label: `settings.roles.${permissionName}${this.rolesTranslationVersion[permissionName] || ''}`,
					value: false,
					config: {
						hideTopLabel: true,
						isCard: true,
						isWithTextTruncate: true,
					},
				});
			});
		});
	}
	// setup categories checkboxes
	setupCategoriesInputs(result: any): void {
		this.categoriesList = result?.map((item: any) => {
			this.categoriesListIcons.push(item.icon);
			return new Checkbox({
				key: item.key,
				label: `settings.roles.${item.label}`,
				value: false,
				config: {
					hideTopLabel: true,
					isCard: true,
					isDot: true,
				},
			});
		});
	}

	// patch preselected permissions and categories
	patchPreSelectedPermissions(): void {
		this.categories().controls.forEach((category: any) => {
			category?.controls?.groups?.controls?.forEach((group: any) => {
				group?.controls?.permissions?.controls?.forEach((permission: AbstractControl) => {
					if (this.permissionsList.indexOf(permission.get('permission')?.value) > -1) {
						permission?.get('checked')?.patchValue(true);
						category?.controls?.checked?.patchValue(true);
					}
				});
			});
		});
	}

	categories(): FormArray {
		return this.formGroup.get('categories') as FormArray;
	}

	newCategory(id: string): FormGroup {
		return this.fb.group({
			id: `${id}`,
			checked: false,
			groups: this.fb.array([]),
		});
	}

	addCategory(category: FormGroup): void {
		this.categories().push(category);
	}
	newPermission(key: string, checked: FormControl): FormGroup {
		return this.fb.group({
			permission: key,
			checked,
		});
	}

	addPermissionInGroup(catIndex: number, groupKey: string, permission: FormGroup): void {
		this.groupPermissions(catIndex, groupKey)?.push(permission);
	}

	newGroup(key: string): FormGroup {
		return this.fb.group({
			key,
			permissions: this.fb.array([]),
		});
	}
	addGroup(catIndex: number, group: FormGroup): void {
		this.permissionGroups(catIndex).push(group);
	}

	permissionGroups(catIndex: number): FormArray {
		return this.categories().at(catIndex).get('groups') as FormArray;
	}

	groupPermissions(catIndex: number, groupKey: string): FormArray {
		const group = this.permissionGroups(catIndex)?.controls?.find(
			(control: AbstractControl) => control.value?.key === groupKey,
		);
		return group?.get('permissions') as FormArray;
	}

	getPermissionGroupControl(id = ''): InputBase {
		return this.permissionsControls[id];
	}

	getCategory(index: number): FormGroup {
		return this.categories().controls[index] as FormGroup;
	}

	getGroupItem(catIndex: number, groupIndex: number, perIndex: number): FormGroup {
		return (this.permissionGroups(catIndex)?.at(groupIndex).get('permissions') as FormArray).at(
			perIndex,
		) as FormGroup;
	}

	checkboxUpdated(formControl: AbstractControl): void {
		const targetFormControl = formControl.get('checked');
		const hasChecked = (formControl.get('groups') as FormArray)?.controls?.some((group: AbstractControl) => {
			return (group?.get('permissions') as FormArray)?.controls?.some(
				(permission: AbstractControl) => permission.get('checked')?.value,
			);
		});
		targetFormControl?.patchValue(hasChecked);
	}
}
