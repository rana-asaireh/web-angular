import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FieldsBuilderComponent } from './fields-builder.component';

describe('FieldsBuilderComponent', () => {
	let component: FieldsBuilderComponent;
	let fixture: ComponentFixture<FieldsBuilderComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FieldsBuilderComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FieldsBuilderComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
