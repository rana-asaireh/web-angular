import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LazyLoadingTemplateComponent } from './lazy-loading-template.component';

describe('LazyLoadingTemplateComponent', () => {
	let component: LazyLoadingTemplateComponent;
	let fixture: ComponentFixture<LazyLoadingTemplateComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [LazyLoadingTemplateComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(LazyLoadingTemplateComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
