import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StagesTemplatesFormComponent } from './stages-templates-form.component';

describe('StagesTemplatesFormComponent', () => {
	let component: StagesTemplatesFormComponent;
	let fixture: ComponentFixture<StagesTemplatesFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StagesTemplatesFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StagesTemplatesFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
