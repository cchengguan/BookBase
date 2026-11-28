import { useState, useEffect } from "react"; 
import EmbeddedViewer from "./bookViewer";

const API_KEY = import.meta.env.VITE_MY_SECRET_API_KEY;

const SearchPage = () => {
    const [bookList, setBookList] = useState([])
    const [searchItem, setSearchItem] = useState("")
    const [clickBook, setClickBook] = useState(false)
    const [selectedBook, setSelectedBook] = useState(null)
    const [category, setCategory] = useState("")
    const [availability, setAvailability] = useState(null)
    const [loading, setLoading] = useState(true)

    const RECOMMENDED_QUERY = "Harry Potter Atomic Habits life"
    const test = async (overrideQuery) => {
        setLoading(true)
        const query = overrideQuery || searchItem || RECOMMENDED_QUERY
        const res = await fetch(
        `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&orderBy=relevance&maxResults=40&key=${API_KEY}`)
        const data = await res.json()
        setBookList(data.items || [])
        setLoading(false)
    }
    useEffect(() => {
        if (!category) return
        let ignore = false
        setLoading(true)
        const fetchCategory = async () => {
            let query2 = category
            if (category === 'happiness success') query2 = "life purpose"
            else if (category === 'Business & Economics') query2 = "investment strategy"
            const res = await fetch(
                `https://www.googleapis.com/books/v1/volumes?q=subject:${encodeURIComponent(category)}+${encodeURIComponent(query2)}&orderBy=relevance&printType=books&maxResults=40&key=${API_KEY}`)
            const data = await res.json()
            if (!ignore) {
                setBookList(data.items || [])
                setLoading(false)
            }
        }
        fetchCategory()
        return () => { ignore = true }
    }, [category])

    useEffect(() => {
        test()
    }, [])

    const handleInputChange = (event) =>
    {
        setSearchItem(event.target.value)
        setCategory("")
    }
    const handleBookClick = (book) => {
        setClickBook(true)
        setSelectedBook(book)
    }
    const handleBackClick = () =>
    {
        setClickBook(false)
        setSelectedBook(null)
    }
    const handleCategoryChange = (event) => {
        setSearchItem("")
        if (!event.target.value)
        {
            test(RECOMMENDED_QUERY)
        }
        setCategory(event.target.value)
    }
    const isbn = selectedBook?.volumeInfo.industryIdentifiers?.find((i) => i.type.startsWith('ISBN'))?.identifier ?? null

    useEffect(() => {
        const fetchAvailability = async (isbn) => {
            if (isbn) {
                const res = await fetch (`https://openlibrary.org/search.json?q=${isbn}`)
                const data = await res.json()
                setAvailability(data.docs[0]?.ebook_access)
            }
            else 
            {
                setAvailability(null)
            }
        }
        fetchAvailability(isbn)
    }, [isbn])
    
    return (
        <>
        {!clickBook && (<div className="bookpage">
            <h1 className="title">BookBase</h1>
            <div className="searchbar">
                <button className="search" onClick={() => {
                    setSearchItem("")
                    setCategory("")
                    test(RECOMMENDED_QUERY)
                }}>
                    <img src="book.png" alt="📖"/>
                </button>
                <select className="genreSelect" value={category} onChange={handleCategoryChange}>
                    <option value="">Select</option>
                    <option value="Business & Economics">Business & Economics</option>
                    <option value="happiness success">Self-Help</option>
                    <option value="Biography">Biography</option>
                    <option value="Philosophy">Philosophy</option>
                    <option value="Politics">Political Science</option>
                    <option value="crime">Crime</option>
                    <option value="asia">Asia</option>
                    <option value="chinese">Chinese</option>
                    <option value="japanese">Japanese</option>
                    <option value="Juvenile Fiction">Children's</option>
                    <option value="comedy">Comedy</option>
                    <option value="adventure">Adventure</option>
                    <option value="fantasy">Fantasy</option>
                    <option value="horror">Horror</option>
                    <option value="romance">Romance</option>
                    <option value="science fiction">Science Fiction</option>
                </select>
                <input type="text" placeholder="Search" value={searchItem} onChange={handleInputChange} onKeyDown={(e) => e.key === "Enter" && test()}/>
                <button className="search" onClick={() => test()}>
                    <img src="search.png" alt="Search"/>
                </button>
            </div>
            <div className="booklist">
                {loading ? (<h3>Loading...</h3>)
                : bookList.length > 0 ? (bookList.map((book) => (
                    <button className="bookCard" key={book.id} onClick={() => handleBookClick(book)}>
                        <img className="thumbnail" src = {book.volumeInfo.imageLinks?.thumbnail} alt={book.id}/>
                        <h2>{book.volumeInfo.title}</h2>
                        <p className="rating">{book.volumeInfo.averageRating ? [...Array(Math.ceil(book.volumeInfo.averageRating))].map((_, i) => {
                                const rating = book.volumeInfo.averageRating
                                if (rating - i >= 1)
                                {
                                    return <img key={i} className="star" src="star.png" alt={i}/>
                                }
                                else
                                {
                                    return <img key={i} className="star" src="rating.png" alt={i}/>
                                }
                            }) : " "}
                        </p>
                    </button>
                ))) : (<h3>No results found</h3>)}
            </div>
        </div>)}
        {clickBook && (<><div className="bookviewer">
            <div className="bookviewCard">
                <button className="Back" onClick={handleBackClick}>
                    <img src="left-arrow.png" alt="Back"/>
                </button>
                <img className="bookviewCardImg" src={selectedBook.volumeInfo.imageLinks?.thumbnail} alt={selectedBook.id}/>
                <h1>{selectedBook.volumeInfo.title}</h1>
                <div className="rating">{selectedBook.volumeInfo.averageRating ? <strong>
                    {[...Array(Math.ceil(selectedBook.volumeInfo.averageRating))].map((_, i) => {
                        const rating = selectedBook.volumeInfo.averageRating
                        if (rating - i >= 1) 
                        {
                            return <img key={i} className="bigStar" src="star.png" alt={i}/>
                        }
                        else 
                        {
                            return <img key={i} className="bigStar" src="rating.png" alt={i}/>
                        }
                    })}
                    </strong> : " "}
                </div>
                <a href="#preview" className="previewContainer"><button className="preview">Preview</button></a>
                <h3>{selectedBook.volumeInfo.subtitle}</h3>
                <span className="Linkcontainer">
                    {(availability === "public" || availability === 'borrowable') && (<button className="Link" onClick={() => window.open(`https://openlibrary.org/isbn/${isbn}`, '_blank')}>Open Library</button>)}
                    {isbn && (
                        <button className="Link" onClick={() => window.open(`https://catalogue.nlb.gov.sg/search?query=${isbn}&searchType=everything&pageSize=20&viewType=grid`, '_blank')}>
                            NLB
                        </button>
                    )}
                    <button className="Link" onClick={() => window.open(`https://search.worldcat.org/search?q=${encodeURIComponent(isbn ?? selectedBook.volumeInfo.title)}`, '_blank')}>Locate</button>
                    <button className="Link" onClick={() => window.open(`https://www.amazon.sg/s?k=${selectedBook.volumeInfo.title}`, '_blank')}>Amazon</button>
                    <button className="Link" onClick={() => window.open(`https://singapore.kinokuniya.com/products?is_searching=true&keywords=${selectedBook.volumeInfo.title}`, '_blank')}>Kinokuniya</button>
                    <button className="Link" onClick={() => window.open(`https://shopee.sg/search?keyword=${selectedBook.volumeInfo.title}%20book`, '_blank')}>Shopee</button>
                </span>
                
                <h4>Description</h4>
                <p>{selectedBook.volumeInfo.description}</p>
                <p><strong>Authors:</strong> {selectedBook.volumeInfo.authors}</p>
                <p><strong>Publisher:</strong> {selectedBook.volumeInfo.publisher}</p>
                <p><strong>Published Date:</strong> {selectedBook.volumeInfo.publishedDate}</p>
                <p><strong>Page count:</strong> {selectedBook.volumeInfo.pageCount}</p>
                <p><strong>Category:</strong> {selectedBook.volumeInfo.categories}</p>
                <p><strong>ISBN: </strong> 
                    {isbn ?? "N/A"}
                </p>
            </div>
            <div className="embeddedBookView" id="preview">
            {selectedBook.accessInfo?.embeddable ? (
                <EmbeddedViewer id = {selectedBook.id} />
            ) : (
                <div style={{ padding: '20px', color: '#777', fontStyle: 'italic' }}>
                No preview canvas available for this edition.
                </div>
            )}
            </div>
        </div>
        </>)}
        </>
    )
}

export default SearchPage