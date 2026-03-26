const cl = console.log;

const commentForm = document.getElementById('commentForm')
const fullnamecontrol = document.getElementById('fullname')
const usernamecontrol = document.getElementById('username')
const commentcontrol = document.getElementById('comment')
const likescontrol = document.getElementById('likes')
const addcommentbtn = document.getElementById('addcommentbtn')
const updatecommentbtn = document.getElementById('updatecommentbtn')
const commentContainer = document.getElementById('commentContainer')
const spinner = document.getElementById('spinner')


const BASE_URL = `https://dummyjson.com`
const COMMENTS_URL = `https://dummyjson.com/comments`

let CommentArr = []

function snackbar(Msg, icon) {
    Swal.fire({
        title: Msg,
        icon: icon,
        timer: 3000
    })
}
function togglespinner(flag) {
    if (flag) {
        spinner.classList.remove('d-none')
    }
    else {
        spinner.classList.add('d-none')
    }
}
//read

function makeApicall(api_url, method_name, msg_body = null) {
    msg_body = msg_body ? JSON.stringify(msg_body) : null

    return fetch(api_url, {
        method: method_name,
        body: msg_body,
        headers: {
            "Content-Type": "application/json",
            auth: 'Token From LS'
        }
    })
        .then(resobj => {
            return resobj.json().then(res => {
                if (!resobj.ok) {
                    let err = res.error || resobj.statusText || "Something Went Wrong"
                    throw new Error(err)

                }
                return res
            })
                .finally(() => {
                    togglespinner()
                })
        })

}

// read

function createcommentscard(arr) {
    let result = '';
    for (let i = arr.length - 1; i >= 0; i--) {
        result += `
                        <div class="col-md-4 mb-4" id="${arr[i].id}">
                        <div class="card shadow comment-card h-100">
                        <div class="card-body">
                        <h5>${arr[i].user.fullName}</h5>
                            <p class="text-muted">@${arr[i].user.username}</p>
                            <p>${arr[i].body}</p>
                            <hr>
                            <p>👍 Likes : ${arr[i].likes}</p>
                            </div>

                                <div class="card-footer d-flex justify-content-between">
                                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                                        <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>
                                        </div>
                            
                                </div>
                                </div>`
    }
    commentContainer.innerHTML = result;

}
makeApicall(COMMENTS_URL, "GET")
    .then(res => {
        CommentArr = res.comments
        createcommentscard(CommentArr)

    })
    .catch(err => {
        cl(err)
    })



//create
function oncommentsubmit(eve) {
    eve.preventDefault()
    let comment_obj = {
        fullName: fullnamecontrol.value,
        username: usernamecontrol.value,
        body: commentcontrol.value,
        postId: 242,
        likes: Number(likescontrol.value),
        userId: 105
    }

    makeApicall(`${COMMENTS_URL}/add`, "POST", comment_obj)
        .then(res => {
            commentForm.reset()
            let col = document.createElement('div')
            col.className = 'col-md-4 mb-4'
            col.id = res.id
            col.innerHTML = `
         <div class="card shadow comment-card h-100">
                        <div class="card-body">
                        <h5>${res.user.fullName}</h5>
                            <p class="text-muted">@${res.user.username}</p>
                            <p>${res.body}</p>
                            <hr>
                            <p>👍 Likes : ${comment_obj.likes}</p>
                            </div>

                                <div class="card-footer d-flex justify-content-between">
                                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                                        <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>
                                        </div>
                            
                                </div>`
            commentContainer.prepend(col)
            snackbar(`The New Comment With Id ${res.id} Is Added Successfully !!`, 'success')
        })
        .catch(err => {
            cl(err)
        })
}


//edit

function onEdit(ele) {
    let EDIT_ID = ele.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${BASE_URL}/comments/${EDIT_ID}`

    makeApicall(EDIT_URL, "GET")
        .then(res => {
            fullnamecontrol.value = res.user.fullName
            usernamecontrol.value = res.user.username
            commentcontrol.value = res.body
            likescontrol.value = res.likes

            updatecommentbtn.classList.remove('d-none')
            addcommentbtn.classList.add('d-none')
        })
        .catch(err => {
            cl(err)
        })
}

//update

function oncommentupdate() {
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    cl(UPDATE_ID)
    localStorage.removeItem('EDIT_ID')
    let UPDATED_URL = `${BASE_URL}/comments/${UPDATE_ID}`
    let UPDATED_OBJ = {
        fullName: fullnamecontrol.value,
        username: usernamecontrol.value,
        body: commentcontrol.value,
        postId: 242,
        likes: Number(likescontrol.value),
        userId: 105

    }

    makeApicall(UPDATED_URL, 'PATCH', UPDATED_OBJ)
        .then(res => {
            commentForm.reset()
            let col = document.getElementById(UPDATE_ID)
            col.innerHTML = `
                            <div class="card shadow comment-card h-100">
                                            <div class="card-body">
                                            <h5>${UPDATED_OBJ.fullName}</h5>
                                                <p class="text-muted">@${UPDATED_OBJ.username}</p>
                                                <p>${UPDATED_OBJ.body}</p>
                                                <hr>
                                                <p>👍 Likes : ${UPDATED_OBJ.likes}</p>
                                                </div>

                                                    <div class="card-footer d-flex justify-content-between">
                                                            <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                                                            <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>
                                                            </div>
                                                
                                                    </div>`
                                                    
            updatecommentbtn.classList.add('d-none')
            addcommentbtn.classList.remove('d-none')

            snackbar(`The New comment with id ${res.id} is Updated Successfully !!! `, 'success')
        })
        .catch(err => {
            cl(err)
        })
}


function onRemove(ele) {
    let REMOVE_ID = ele.closest('.col-md-4').id
    let REMOVE_URL = `${BASE_URL}/comments/${REMOVE_ID}`

    Swal.fire({
        title: "Do you want to remove this?",
        showCancelButton: true,
        confirmButtonText: "REMOVE",
    }).then((result) => {
        if (result.isConfirmed) {

            makeApicall(REMOVE_URL, "DELETE")
                .then(res => {
                    ele.closest('.col-md-4').remove()
                    snackbar(`the comment with id ${REMOVE_ID} is removed successfully !!!`, 'success')
                })
                .catch(err => {
                    snackbar(err)
                })

        }

    });

}

commentForm.addEventListener('submit', oncommentsubmit)
updatecommentbtn.addEventListener('click', oncommentupdate)