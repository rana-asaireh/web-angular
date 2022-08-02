import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtendedFieldsItemsComponent } from './extended-fields-items.component';

describe('ExtendedFieldsItemsComponent', () => {
	let component: ExtendedFieldsItemsComponent;
	let fixture: ComponentFixture<ExtendedFieldsItemsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExtendedFieldsItemsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExtendedFieldsItemsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
