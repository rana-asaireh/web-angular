import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublishedPostWrapperV2Component } from './published-post-wrapper-v2.component';

describe('PublishedPostWrapperV2Component', () => {
	let component: PublishedPostWrapperV2Component;
	let fixture: ComponentFixture<PublishedPostWrapperV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PublishedPostWrapperV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PublishedPostWrapperV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
