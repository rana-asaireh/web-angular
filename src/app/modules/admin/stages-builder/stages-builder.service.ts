import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { apiPaths } from '@shared/api-paths';
import { CUSTOM_EMAIL_ACTION } from '@shared/constants/stages';
import { IN_CHARGE, STAKEHOLDERS_USERS_TYPES } from '@shared/constants/users';
import { LANGUAGE } from '@shared/constants/website-settings';
import { FilterOptions } from '@shared/models/dropdown-values.model';
import { DynamicInput, Option, SelectedDate } from '@shared/models/dynamic-input.model';
import {
	CheckListItem,
	CriteriaField,
	CustomEmail,
	Stage,
	StageAction,
	StageDto,
	StagesList,
	StageTemplate,
	StageTemplateList,
	UpdateStageRequest,
	WeightedFormField,
} from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { isNotNullable } from '@shared/utilities/object';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class StagesBuilderService {
	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {}

	getList(params: FilterOptions): Observable<StagesList> {
		return this.http.get<StagesList>(apiPaths.admin.stagesBuilder.stagesList, { params: params as any });
	}

	getStageDetails(id: string): Observable<Stage> {
		return this.http.get<Stage>(`${apiPaths.admin.stagesBuilder.stagesDetails.replace('{id}', id)}`);
	}

	createStage(body: any): Observable<any> {
		return this.http.post(`${apiPaths.admin.stagesBuilder.create}`, {
			...body,
		});
	}
	createStageCategory(id: string, body: any): Observable<any> {
		return this.http.post(`${apiPaths.admin.stagesBuilder.createCategory.replace('{id}', id)}`, {
			...body,
		});
	}
	createStageCategoryItem(id: string, categoryId: string, body: any): Observable<any> {
		return this.http.post(
			`${apiPaths.admin.stagesBuilder.createCategoryItem
				.replace('{id}', id)
				.replace('{categoryId}', categoryId)}`,
			{
				...body,
			},
		);
	}
	updateStage(id: string, body: UpdateStageRequest): Observable<any> {
		return this.http.put(`${apiPaths.admin.stagesBuilder.update.replace('{id}', id)}`, body);
	}
	updateStageOrder(
		id: string,
		body: {
			order: number;
		},
	): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.stagesBuilder.updateOrder.replace('{id}', id).replace('{order}', body.order.toString())}`,
			{},
		);
	}
	updateStageCategory(id: string, categoryId: string, body: UpdateStageRequest): Observable<any> {
		const saveObject = {
			...body,
		};
		return this.http.put(
			`${apiPaths.admin.stagesBuilder.updateCategory.replace('{id}', id).replace('{categoryId}', categoryId)}`,
			saveObject,
		);
	}
	updateStageCategoryItem(id: string, categoryId: string, itemId: string, body: UpdateStageRequest): Observable<any> {
		const saveObject = {
			...body,
		};
		return this.http.put(
			`${apiPaths.admin.stagesBuilder.updateCategoryItem
				.replace('{id}', id)
				.replace('{categoryId}', categoryId)
				.replace('{itemId}', itemId)}`,
			saveObject,
		);
	}

	deleteStage(id: string, restore?: boolean): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.stagesBuilder.delete.replace('{id}', id)}${restore ? '?_restore=' + restore : ''}`,
		);
	}
	deleteStageCategory(stageId: string, categoryId: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.stagesBuilder.deleteCategory
				.replace('{id}', stageId)
				.replace('{categoryId}', categoryId)}`,
		);
	}
	deleteStageCategoryItem(stageId: string, categoryId: string, itemId: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.stagesBuilder.deleteCategoryItem
				.replace('{id}', stageId)
				.replace('{categoryId}', categoryId)
				.replace('{itemId}', itemId)}`,
		);
	}

	reOrderStageCategory({ id, categoryId, order }: { id: string; categoryId: string; order: number }): Observable<{}> {
		return this.http.put(
			`${apiPaths.admin.stagesBuilder.reOrderCategory
				.replace('{id}', id)
				.replace('{categoryId}', categoryId)
				.replace('{order}', order.toString())}`,
			{},
		);
	}

	loadActions(): Observable<StageAction[]> {
		return this.http.get<StageAction[]>(`${apiPaths.admin.stagesBuilder.getActions}`);
	}

	getTemplates(params: { [key: string]: string | string[] } = {}): Observable<StageTemplateList> {
		return this.http
			.get<StageTemplateList>(apiPaths.admin.stagesBuilder.templates.list, { params })
			.pipe(
				map((data: StageTemplateList) => {
					const lang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || 'EN';
					data?.docs?.forEach((template: StageTemplate) => {
						template.name = template.translations[lang]?.name || template.name;
					});
					return data;
				}),
			);
	}

	getTemplateById(id: string): Observable<StageTemplate> {
		return this.http.get<StageTemplate>(apiPaths.admin.stagesBuilder.templates.findById.replace('{id}', id));
	}

	createTemplate(template: StageTemplate): Observable<StageTemplate> {
		return this.http.post<StageTemplate>(apiPaths.admin.stagesBuilder.templates.create, template);
	}

	copyStageTemplate({ body }: { body: StageTemplate & { stage_template_id: string } }): Observable<StageTemplate> {
		return this.http.post<StageTemplate>(apiPaths.admin.stagesBuilder.templates.copy, body);
	}

	updateTemplate(id: string, template: StageTemplate): Observable<StageTemplate> {
		return this.http.put<StageTemplate>(
			apiPaths.admin.stagesBuilder.templates.update.replace('{id}', id),
			template,
		);
	}

	deleteTemplate(id: string, restore: boolean = false): Observable<StageTemplate> {
		return this.http.delete<StageTemplate>(
			apiPaths.admin.stagesBuilder.templates.delete.replace('{id}', id) + '?_restore=' + restore,
		);
	}

	formatFormModelToAPIModel({
		form,
		customEmails,
		templateId,
		joiningDates,
		criteriaFields,
	}: {
		form: FormGroup;
		customEmails: { email: string[]; action: string }[];
		templateId?: string;
		joiningDates?: SelectedDate[];
		criteriaFields?: CriteriaField[][];
	}): StageDto {
		const formValue = form.value;
		formValue.criteriaFields = criteriaFields;
		const formRawValue = form.getRawValue();
		return {
			name: formValue.name.trim(),
			translations: {
				EN: { name: formValue.name.trim() },
				AR: { name: formValue.translationName.trim() },
			},
			skippable: !!formRawValue.skippable,
			inform_candidate_to_resign: !!formValue.inform_candidate_to_resign,
			final_stage: false,
			joining_date_required: !!formValue.joining_date_required,
			with_routing_doc: !!formValue.with_routing_doc,
			candidate_signature_required: !!formValue.candidate_signature_required,
			initial_signature: !!formValue.initial_signature,
			final_approver_signature_required: !!formValue.final_approver_signature_required,
			action: formValue.action || undefined,
			on_site_candidate_signature: !!formValue.on_site_candidate_signature,
			order: 3,
			cc_stakeholders: !!formValue.cc_stakeholders,
			bcc_stakeholders: !!formValue.bcc_stakeholders,
			cc_stakeholders_on_reject: !!formValue.cc_stakeholders_on_reject,
			allowed_joining_days: formValue?.allowed_joining_days || [],
			...(isNotNullable(templateId) && { stage_template: templateId }),
			offer_letters: formValue.offer_letters,
			salary_scale_approvers: !!formValue.salary_scale_approvers,
			skip_candidate_action: !!formValue.skip_candidate_action,
			all_approvers_signature_required: !!formValue.all_approvers_signature_required,
			number_of_last_approvers_signature_required:
				formValue.number_of_last_approvers_signature_required || undefined,
			salary_to_be_offered: !!formValue.salary_to_be_offered,
			custom_emails: this.prepareCustomEmailsForPayload(customEmails),
			selected_joining_dates: joiningDates,
			is_exportable: !!formValue.is_exportable,
			weighted_form_fields: this.prepareWeightedFormFields(formValue),
			...this.splitStakeholdersEmailsAndRoles(formValue),
		};
	}

	splitStakeholdersEmailsAndRoles({
		cc_stakeholders_dropdown,
		bcc_stakeholders_dropdown,
		cc_stakeholders,
		bcc_stakeholders,
	}: {
		cc_stakeholders_dropdown: string[];
		bcc_stakeholders_dropdown: string[];
		cc_stakeholders: boolean;
		bcc_stakeholders: boolean;
	}): {
		cc_stakeholders_roles: string[];
		cc_stakeholders_emails: string[];
		bcc_stakeholders_roles: string[];
		bcc_stakeholders_emails: string[];
	} {
		let cc_stakeholders_emails: string[] = [];
		let cc_stakeholders_roles: string[] = [];
		let bcc_stakeholders_emails: string[] = [];
		let bcc_stakeholders_roles: string[] = [];
		const stakeholderRolesKeys = Object.values(STAKEHOLDERS_USERS_TYPES);

		if (cc_stakeholders === false) {
			cc_stakeholders_roles = [];
			cc_stakeholders_emails = [];
		} else {
			cc_stakeholders_dropdown?.forEach(stakeholder => {
				stakeholderRolesKeys.includes(stakeholder)
					? cc_stakeholders_roles.push(stakeholder)
					: cc_stakeholders_emails.push(stakeholder);
			});
		}

		if (bcc_stakeholders === false) {
			bcc_stakeholders_roles = [];
			bcc_stakeholders_emails = [];
		} else {
			bcc_stakeholders_dropdown?.forEach(stakeholder => {
				stakeholderRolesKeys.includes(stakeholder)
					? bcc_stakeholders_roles.push(stakeholder)
					: bcc_stakeholders_emails.push(stakeholder);
			});
		}

		return {
			cc_stakeholders_emails,
			cc_stakeholders_roles,
			bcc_stakeholders_emails,
			bcc_stakeholders_roles,
		};
	}

	prepareCustomEmailsForPayload(customEmails: { email: string[]; action: string }[]): CustomEmail[] {
		return customEmails.map(customEmail => {
			return {
				action: CUSTOM_EMAIL_ACTION[customEmail.action].action,
				send_to: CUSTOM_EMAIL_ACTION[customEmail.action].send_to,
				email_list: [{ email: customEmail.email, level: CUSTOM_EMAIL_ACTION[customEmail.action]?.level || 1 }],
			};
		});
	}

	reOrderChecklistItem({
		stageId,
		categoryId,
		checklistItemId,
		order,
	}: {
		stageId: string;
		categoryId: string;
		checklistItemId: string;
		order: number;
	}): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.stagesBuilder.reOrderChecklistItem
				.replace('{id}', stageId)
				.replace('{categoryId}', categoryId)
				.replace('{checklistItemId}', checklistItemId)
				.replace('{order}', order + '')}`,
			{},
		);
	}

	combineStakeholders({ cc_stakeholders_roles = [], cc_stakeholders_emails = [] }: Stage | CheckListItem): string[] {
		return [...cc_stakeholders_roles, ...cc_stakeholders_emails];
	}

	combineBccStakeholders({
		bcc_stakeholders_roles = [],
		bcc_stakeholders_emails = [],
	}: Stage | CheckListItem): string[] {
		return [...bcc_stakeholders_roles, ...bcc_stakeholders_emails];
	}

	enableDisableInchargeLevels({
		inchargeLevels,
		inchargeArray,
	}: {
		inchargeLevels: FormArray;
		inchargeArray: string[];
	}): void {
		inchargeLevels.controls?.forEach((inchargeLevelFormGroup, index: number) => {
			const prevIncharge = inchargeLevels.at(index - 1);
			const prevInchargeValue = prevIncharge?.value;
			const nextIncharge = inchargeLevels.at(index + 1);
			const nextInchargeValue = nextIncharge?.value;

			inchargeArray.forEach(key => {
				if (prevInchargeValue?.[key] || nextInchargeValue?.[key]) {
					inchargeLevelFormGroup.get(key)?.disable();
				} else {
					inchargeLevelFormGroup.get(key)?.enable();
				}
			});
		});
	}

	assignOfficersDropdownOptions({
		inchargeLevels,
		inchargeOfficersInputs,
		officers,
	}: {
		inchargeLevels: FormArray;
		inchargeOfficersInputs: DynamicInput[];
		officers: Option[];
	}): void {
		const inchargeLevelsValue = inchargeLevels.value;
		inchargeOfficersInputs.forEach((input: DynamicInput, index: number) => {
			const prevOfficers = inchargeLevelsValue[index - 1]?.[input.key] || [];
			const nextOfficers = inchargeLevelsValue[index + 1]?.[input.key] || [];
			inchargeOfficersInputs[index] = {
				...input,
				options: officers.filter(({ _id }) => !prevOfficers.includes(_id) && !nextOfficers.includes(_id)),
			};
		});
	}

	removeDuplicatedOptions({ options }: { options: Option[] }): Option[] {
		return options.filter((option, position, arr) => {
			return arr.map(theOption => theOption?._id).indexOf(option?._id) === position;
		});
	}

	fetchStageTemplateById({
		stageTemplate,
		stagesTemplate,
		numberOfApplications,
		isCopy,
		updateStageTemplate,
		loadStages,
		handleDeletedStageTemplate,
	}: {
		stageTemplate?: string;
		stagesTemplate?: DynamicInput;
		numberOfApplications: number;
		isCopy: boolean;
		updateStageTemplate: (args: { stageTemplateDoc: StageTemplate }) => void;
		loadStages: (stageTemplate: string) => void;
		handleDeletedStageTemplate: () => void;
	}): void {
		if (!stageTemplate) {
			return;
		}

		this.getTemplateById(stageTemplate)
			.pipe(take(1))
			.subscribe((stageTemplateDoc: StageTemplate) => {
				if (!stagesTemplate) {
					return;
				}
				const isStageTemplateDocDeleted = stageTemplateDoc.deleted;
				const shouldHandleDeletedTemplate = !numberOfApplications || isCopy;

				if (isStageTemplateDocDeleted && shouldHandleDeletedTemplate) {
					handleDeletedStageTemplate();
				} else {
					updateStageTemplate({ stageTemplateDoc });
					loadStages(stageTemplate);
				}
			});
	}

	generateStageTemplateOptions({
		id = '',
		name,
		existingOptions = [],
	}: {
		id?: string;
		name: string;
		existingOptions?: Option[];
	}): Option[] {
		return [{ _id: id, option: name }, ...existingOptions];
	}

	updateStageTemplate({
		stageTemplateDoc,
		stagesTemplate,
	}: {
		stageTemplateDoc: StageTemplate;
		stagesTemplate?: DynamicInput;
	}): DynamicInput | undefined {
		if (!stagesTemplate) {
			return;
		}

		const currentSelectedTemplate = stagesTemplate.options?.some(({ _id }) => _id === stageTemplateDoc._id);
		if (!currentSelectedTemplate) {
			const { _id: id, name } = stageTemplateDoc;

			return {
				...stagesTemplate,
				options: this.generateStageTemplateOptions({ id, name, existingOptions: stagesTemplate.options }),
			} as DynamicInput;
		}

		return stagesTemplate;
	}

	prepareWeightedFormFields({
		weightedFormFields = [],
		criteriaFields = [],
	}: {
		weightedFormFields: {
			nameInEnglish: string;
			nameInArabic: string;
			weight: string;
			criteria_id: string;
			auto_calculated: boolean;
			editable: boolean;
		}[];
		criteriaFields: CriteriaField[][];
	}): WeightedFormField[] {
		return weightedFormFields.map(
			({ weight, nameInArabic, nameInEnglish, auto_calculated, criteria_id, editable }, index: number) =>
				auto_calculated
					? {
							auto_calculated,
							weight: Number(weight) ?? 0,
							criteria_id,
							criteria_fields: criteriaFields[index] ?? [],
							editable: !!editable,
					  }
					: {
							weight: Number(weight) ?? 0,
							translations: {
								AR: { name: nameInArabic ?? '' },
								EN: { name: nameInEnglish ?? '' },
							},
							name: nameInEnglish || '',
							auto_calculated,
					  },
		);
	}

	getChecklistVariables(): Observable<string[]> {
		return this.http.get<string[]>(apiPaths.admin.stagesBuilder.checklistVariables).pipe(
			map(data => {
				return data.map(variable => '${' + variable + '}');
			}),
		);
	}

	isInchargeHasValidUsers({ incharges }: { incharges: string[] }): boolean {
		const inchargeRoles = Object.values(IN_CHARGE);
		return incharges?.some((incharge: string) => inchargeRoles.includes(incharge));
	}

	getDocumentChecklistItems(params: {
		term?: string;
		ids?: string[];
	}): Observable<{ docs: { _id: string; name: string }[] }> {
		return this.http.get<{ docs: { _id: string; name: string }[] }>(
			apiPaths.admin.stagesBuilder.documentChecklistItems,
			{
				params,
			},
		);
	}

	getStagesByAction({ stageAction }: { stageAction: string }): Observable<Stage[]> {
		return this.http.get<any[]>(apiPaths.admin.stagesBuilder.stagesByAction, {
			params: { stage_action: stageAction },
		});
	}

	mapStagesToOptions({ stages }: { stages: Stage[] }): Option[] {
		const lang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
		return stages.map(({ _id, name, translations, stage_template }) => ({
			_id,
			option: [
				stage_template?.translations[lang]?.name || stage_template?.name,
				translations?.[lang]?.name || name,
			]
				.filter(Boolean)
				.join(' - '),
		}));
	}

	buildSendByEmailOptions(): Option[] {
		const roles = [
			STAKEHOLDERS_USERS_TYPES.HIRING_MANAGER,
			STAKEHOLDERS_USERS_TYPES.RECRUITER,
			STAKEHOLDERS_USERS_TYPES.OFFICER,
		];

		return roles.map(role => ({
			_id: role,
			option: `settings.stages_builder.${role}`,
		}));
	}

	initializeSendByEmailInputs(
		formGroup: FormGroup,
		sendDynamicDocAttachmentInput: DynamicInput,
		dynamicDocEmailsInput: DynamicInput,
		sendByEmailTemplateInput: DynamicInput,
	) {
		const sendAttachmentValue = !!formGroup?.get('send_attachment')?.value;
		const rawValue = formGroup?.get('dynamic_doc_emails')?.value;
		const dynamicDocValues: string[] = Array.isArray(rawValue) ? rawValue : rawValue ? [rawValue] : [];
		const templateValue = formGroup?.get('send_by_email_template')?.value;

		return {
			sendDynamicDocAttachmentInput: {
				...sendDynamicDocAttachmentInput,
				value: sendAttachmentValue,
			},
			dynamicDocEmailsInput: this.buildDynamicDocEmailsInput(dynamicDocValues, dynamicDocEmailsInput),
			sendByEmailTemplateInput: this.buildTemplateAnswer(templateValue, sendByEmailTemplateInput),
		};
	}

	buildDynamicDocEmailsInput(values: string[], currentInput: any) {
		const fixedOptions = this.buildSendByEmailOptions();

		const selectedValues = (values || []).filter(Boolean);

		const customOptions: Option[] = selectedValues
			.filter(value => !fixedOptions.some(option => option._id === value))
			.map(value => ({
				_id: value,
				option: value,
			}));

		return {
			...currentInput,
			options: [...fixedOptions, ...customOptions],
			answer: selectedValues.length ? selectedValues : undefined,
		};
	}

	buildTemplateAnswer(value: string | string[] | null | undefined, currentInput: any) {
		return {
			...currentInput,
			answer: Array.isArray(value) ? (value.length ? value : undefined) : value ? [value] : undefined,
		};
	}
}
