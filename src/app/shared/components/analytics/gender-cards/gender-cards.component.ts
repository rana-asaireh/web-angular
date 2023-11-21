import { Component, Input, OnChanges } from '@angular/core';

@Component({
	selector: 'hyr-gender-cards',
	templateUrl: './gender-cards.component.html',
	styleUrls: ['./gender-cards.component.scss'],
})
export class GenderCardsComponent implements OnChanges {
	@Input() genderData?: any[];
	@Input() total?: number;
	//TODO:: Merge all Objects into one.
	GENDERS_ARABIC_TRANSLATION = { ذكر: 'Male', انثى: 'Female', 'غير محدد': 'Not Specified' };
	GENDERS_ICON = {
		Male: { icon: 'ri-men-fill', color: 'text-purple' },
		Female: { icon: 'ri-women-fill', color: 'text-danger' },
	};
	GENDERS_CLASSES = { Male: 'bg-purple-100', Female: 'bg-danger-100', 'Not Specified': 'border' };

	constructor() {}

	ngOnChanges(): void {
		if (this.genderData) {
			this.genderData = this.formatGenderPayload(this.genderData);
		}
	}

	formatGenderPayload(
		gender: any[],
	): { key?: string; percentage?: number; iconClass: { icon?: string; color?: string }; class?: string }[] {
		return gender?.map((bucket: any) => {
			const percentage = Number(
				bucket?.percentage || ((bucket.value?.buckets[0].doc_count / (this.total ?? 1)) * 100).toFixed(1),
			);

			return {
				key: bucket.value?.buckets[0].key || bucket?.name,
				percentage: isNaN(percentage) ? 0 : percentage,
				iconClass:
					(this.GENDERS_ICON?.[bucket.value?.buckets[0].key || bucket?.name] ||
						this.GENDERS_ICON?.[
							this.GENDERS_ARABIC_TRANSLATION[bucket.value?.buckets[0].key || bucket?.name]
						]) ??
					'',
				class:
					(this.GENDERS_CLASSES?.[bucket.value?.buckets[0].key || bucket?.name] ||
						this.GENDERS_CLASSES?.[
							this.GENDERS_ARABIC_TRANSLATION[bucket.value?.buckets[0].key || bucket?.name]
						]) ??
					'',
			};
		});
	}
}
