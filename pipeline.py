from agents import build_reader_agent , build_search_agent , writer_chain ,  critic_chain

def research_pipeline(topic:str) ->str:

    state = {}

    # search agent 
    print("\n"+" ="*50)
    print("Step 1 - seaech agent is working...")
    print("="*50)


    search_agent = build_search_agent()
    search_result = search_agent.invoke({
        "messages" : [("human" , f"Find recent, reliable and detailed information about: {topic}")]
    })
    state["search_result"] = search_result['messages'][-1].content
    print("\n search result ",state['search_result'])



    # Reader agent
    print("\n"+" ="*50)
    print("step 2 - Reader agent is scraping top resources ...")
    print("="*50)

    reader_agent = build_reader_agent()
    reader_result = reader_agent.invoke({
        "messages": [("human",
            f"Based on the following search results about '{topic}', "
            f"pick the most relevant URL and scrape it for deeper content.\n\n"
            f"Search Results:\n{state['search_result'][:800]}"
        )]
    })


    state["scraped_content"] = reader_result['messages'][-1].content
    print("\nscraped content: \n", state['scraped_content'])


    #step 3 - writer chain 

    print("\n"+" ="*50)
    print("step 3 - Writer is drafting the report ...")
    print("="*50)

    research_combined = (
        f"Search Result : \n {state['search_result']} \n\n"
        f"Detailed Scraped Content : \n {state['scraped_content']}"
    )    

    state['report'] = writer_chain.invoke({
        "topic" : topic,
        "research" : research_combined
    })


    print("\n Final Report\n",state['report'])

    #critic report 

    print("\n"+" ="*50)
    print("step 4 - critic is reviewing the report ")
    print("="*50)

    state["feedback"] = critic_chain.invoke({
        "report":state['report']
    })

    print("\n critic report \n", state['feedback'])

    return state



if __name__ == "__main__":
    topic = input("\n Enter a research topic : ")
    research_pipeline(topic)


