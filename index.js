import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import bodyParser from "body-parser";
import { Console } from "console";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = 3000;

const posts = []

class BlogPost {
    constructor(title, content){
    this.title = title;
    this.content = content;
    this.id = Date.now();
    }

    // getter for date string to display
    get dateString() {
        return new Date(this.id).toDateString();
    }
}
// helper function to add a post to the global array
function addToPosts( title, content ){
    // create blog post obj
    const blogPost = new BlogPost(title, content);
    posts.push(blogPost);
}

// helper function to remove posts from global array given an id
function removePostById( id ) {
    const postIndex = posts.findIndex( post => {
        return post.id === id; // return index where post matches given date
    });

    // check post found
    if (postIndex !== -1) {
        // remove
        posts.splice(postIndex, 1);
    }
}

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.listen(port, () =>{
    console.log(`Server running on port ${port}`);
})

app.post("/create", (req, res) => {
    addToPosts( req.body["title"], req.body["content"] );
    res.redirect("/");
});


app.get("/", (req, res) => {
    res.render(path.join(__dirname, "views/index.ejs"), {
        blogPosts: posts
    });
});

app.post("/posts/action", (req, res) => {
    const action = req.body.action;
    const postId = Number(req.body.id); // cast as number to pass '==='


    if (action == "remove") {
        removePostById(postId);
        res.redirect("/");
    }

    if (action == "edit"){
        const post = posts.find(p => {
            return p.id === postId; // return post matching given date
        });
        if (post) {
            res.render(path.join(__dirname, "views/edit.ejs"), {
                post: post, // pass the post to the edit form
            });
        } else {
            console.log("Error accessing post for editing");
        }
    }
});

app.post("/edit", (req,res) => {
    const title = req.body["title"];
    const content = req.body["content"];
    const id = Number(req.body.id); // cast as number to pass '==='

    const post = posts.find( p => {
        return p.id === id;
    });

    // check post found
    if (post) {
        // replace title
        post.title = title;
        // replace content
        post.content = content;
    }
    
    res.redirect("/");
});





