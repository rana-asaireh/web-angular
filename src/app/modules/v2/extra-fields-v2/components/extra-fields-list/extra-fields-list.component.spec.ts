import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtraFieldsListComponent } from './extra-fields-list.component';

describe('ExtraFieldsListComponent', () => {
	let component: ExtraFieldsListComponent;
	let fixture: ComponentFixture<ExtraFieldsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExtraFieldsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExtraFieldsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
