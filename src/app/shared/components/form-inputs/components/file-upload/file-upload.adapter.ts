import {
    HttpRequest,
    HttpClient,
    HttpEventType
} from "@angular/common/http";
import { catchError, map } from "rxjs/operators";
import { Observable, of } from "rxjs";
import {
    FilePickerAdapter,
    UploadStatus,
    FilePreviewModel
} from "ngx-awesome-uploader";

export class FileUploadAdapter extends FilePickerAdapter {
    uploadProgress = 0;

    constructor(private http: HttpClient) {
        super();
    }

    // TODO:: to be dynamic when connect to backend
    public uploadFile(fileItem: FilePreviewModel): any {
        const form = new FormData();
        form.append("file", fileItem.file);
        const api = "https://ngx-awesome-uploader.free.beeceptor.com/upload";
        const req = new HttpRequest("POST", api, form, { reportProgress: true });
        return this.http.request(req).pipe(
            map((res: any): any => {
                if (res?.type === HttpEventType.Response) {
                    const responseFromBackend = res.body;
                    return {
                        body: responseFromBackend,
                        status: UploadStatus.UPLOADED
                    };
                }
                else if (res.type === HttpEventType.UploadProgress) {
                    this.uploadProgress = +Math.round((100 * res.loaded) / res.total);
                    return {
                        status: UploadStatus.IN_PROGRESS,
                        progress: this.uploadProgress
                    };
                }
            }),
            catchError(er => {
                console.log(er);
                return of({ status: UploadStatus.ERROR, body: er });
            })
        );
    }

    public removeFile(fileItem: FilePreviewModel): Observable<any> {
        // TODO:: to be dynamic when connect to backend
        const id = 50;
        const responseFromBackend = fileItem.uploadResponse;
        const removeApi = "https://run.mocky.io/v3/dedf88ec-7ce8-429a-829b-bd2fc55352bc";
        return this.http.post(removeApi, { id });
    }
}
