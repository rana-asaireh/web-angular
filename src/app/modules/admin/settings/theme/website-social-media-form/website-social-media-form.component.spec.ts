import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WebsiteSocialMediaFormComponent } from './website-social-media-form.component';

describe('WebsiteSocialMediaFormComponent', () => {
	let component: WebsiteSocialMediaFormComponent;
	let fixture: ComponentFixture<WebsiteSocialMediaFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [WebsiteSocialMediaFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(WebsiteSocialMediaFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
